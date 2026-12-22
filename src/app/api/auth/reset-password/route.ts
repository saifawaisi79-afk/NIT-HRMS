import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resetPasswordTokenSchema } from "@/lib/schemas";
import { hashOpaqueToken, hashPassword, validatePasswordPolicy } from "@/lib/security";
import { extractClientIp, verifyCsrfOrigin, writeAuditLog } from "@/lib/auth-server";

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json(
      { success: false, error: "Invalid request origin." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = resetPasswordTokenSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid reset request." },
        { status: 400 }
      );
    }

    const settings =
      (await prisma.systemSettings.findUnique({ where: { key: "default" } })) || {
        minPasswordLength: 10,
      };
    const policy = validatePasswordPolicy(parsed.data.newPassword, settings.minPasswordLength);
    if (!policy.valid) {
      return NextResponse.json(
        { success: false, error: policy.errors[0] },
        { status: 400 }
      );
    }

    const tokenHash = hashOpaqueToken(parsed.data.token);
    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    const now = new Date();
    if (!record || record.usedAt || record.expiresAt <= now || record.user.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, error: "Reset link is invalid or has expired." },
        { status: 400 }
      );
    }

    const nextHash = await hashPassword(parsed.data.newPassword);
    await prisma.$transaction([
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: now },
      }),
      prisma.session.updateMany({
        where: { userId: record.userId, revokedAt: null },
        data: { revokedAt: now },
      }),
      prisma.user.update({
        where: { id: record.userId },
        data: {
          passwordHash: nextHash,
          mustChangePassword: false,
          passwordChangedAt: now,
          tokenVersion: { increment: 1 },
          failedLoginAttempts: 0,
          lockedUntil: null,
        },
      }),
    ]);

    await writeAuditLog({
      actorUserId: record.userId,
      actorLoginId: record.user.loginId,
      actorName: record.user.name,
      actorRole: record.user.role,
      targetUserId: record.userId,
      targetLoginId: record.user.loginId,
      action: "PASSWORD_RESET_COMPLETED",
      module: "Auth",
      summary: `Password reset completed via token for ${record.user.loginId}`,
      ipAddress: extractClientIp(req),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[auth/reset-password POST]", error);
    return NextResponse.json(
      { success: false, error: "Failed to reset password." },
      { status: 500 }
    );
  }
}
