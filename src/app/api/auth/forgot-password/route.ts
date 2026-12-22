import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forgotPasswordSchema } from "@/lib/schemas";
import { generateOpaqueToken, hashOpaqueToken } from "@/lib/security";
import { isEmailDeliveryConfigured, sendTransactionalEmail } from "@/lib/mailer";
import { extractClientIp, verifyCsrfOrigin, writeAuditLog } from "@/lib/auth-server";

export async function GET() {
  const settings = await prisma.systemSettings.findUnique({
    where: { key: "default" },
    select: { emailEnabled: true },
  });
  return NextResponse.json({
    success: true,
    emailConfigured: Boolean(settings?.emailEnabled && isEmailDeliveryConfigured()),
  });
}

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json(
      { success: false, error: "Invalid request origin." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Identifier is required." },
        { status: 400 }
      );
    }

    const settings = await prisma.systemSettings.findUnique({
      where: { key: "default" },
      select: { emailEnabled: true, portalName: true },
    });

    if (!settings?.emailEnabled || !isEmailDeliveryConfigured()) {
      return NextResponse.json({
        success: true,
        emailConfigured: false,
        message:
          "Email delivery is not configured on this instance. Password resets must be issued by your onboarding authority (Admin for HODs, HOD for Faculty, Faculty for Students).",
      });
    }

    const id = parsed.data.identifier;
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ loginId: id.toUpperCase() }, { email: id.toLowerCase() }],
      },
    });

    if (user && user.status === "ACTIVE") {
      const rawToken = generateOpaqueToken();
      const tokenHash = hashOpaqueToken(rawToken);
      const expiresAt = new Date(Date.now() + 30 * 60_000);

      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt,
        },
      });

      const baseUrl = req.nextUrl.origin;
      const resetLink = `${baseUrl}/reset-password?token=${rawToken}`;

      await sendTransactionalEmail({
        to: user.email,
        subject: `${settings.portalName || "CSE Nexus"} — Password Reset Request`,
        text: `Hello ${user.name},\n\nUse this single-use link within 30 minutes to reset your password:\n${resetLink}\n\nIf you did not request this, ignore this message.`,
      });

      await writeAuditLog({
        actorUserId: user.id,
        actorLoginId: user.loginId,
        action: "PASSWORD_RESET_REQUESTED",
        module: "Auth",
        summary: `Password reset email requested for ${user.loginId}`,
        ipAddress: extractClientIp(req),
      });
    }

    return NextResponse.json({
      success: true,
      emailConfigured: true,
      message:
        "If an active account matches that identifier, a time-limited reset link has been sent.",
    });
  } catch (error) {
    console.error("[auth/forgot-password POST]", error);
    return NextResponse.json(
      { success: false, error: "Could not process password reset request." },
      { status: 500 }
    );
  }
}
