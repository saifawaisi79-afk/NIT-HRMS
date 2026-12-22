import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { changePasswordSchema } from "@/lib/schemas";
import { hashPassword, validatePasswordPolicy, verifyPassword } from "@/lib/security";
import {
  attachSessionCookie,
  createSessionAndJwt,
  withAuth,
  writeAuditLog,
} from "@/lib/auth-server";

export const POST = withAuth(
  { allowMustChangePassword: true },
  async (req: NextRequest, auth) => {
    try {
      const body = await req.json().catch(() => null);
      const parsed = changePasswordSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          {
            success: false,
            error: parsed.error.issues[0]?.message || "Invalid password update input.",
          },
          { status: 400 }
        );
      }

      const { currentPassword, newPassword } = parsed.data;
      const settings =
        (await prisma.systemSettings.findUnique({ where: { key: "default" } })) || {
          minPasswordLength: 10,
        };

      const policyCheck = validatePasswordPolicy(newPassword, settings.minPasswordLength);
      if (!policyCheck.valid) {
        return NextResponse.json(
          { success: false, error: policyCheck.errors[0], details: policyCheck.errors },
          { status: 400 }
        );
      }

      const dbUser = await prisma.user.findUnique({ where: { id: auth.user.id } });
      if (!dbUser) {
        return NextResponse.json(
          { success: false, error: "Account not found." },
          { status: 404 }
        );
      }

      const matchesCurrent = await verifyPassword(currentPassword, dbUser.passwordHash);
      if (!matchesCurrent) {
        return NextResponse.json(
          { success: false, error: "Current password is incorrect." },
          { status: 400 }
        );
      }

      const sameAsOld = await verifyPassword(newPassword, dbUser.passwordHash);
      if (sameAsOld) {
        return NextResponse.json(
          {
            success: false,
            error: "New password cannot match your temporary or current password.",
          },
          { status: 400 }
        );
      }

      const nextHash = await hashPassword(newPassword);
      const now = new Date();
      const nextTokenVersion = dbUser.tokenVersion + 1;

      await prisma.$transaction([
        prisma.session.updateMany({
          where: { userId: dbUser.id, revokedAt: null },
          data: { revokedAt: now },
        }),
        prisma.user.update({
          where: { id: dbUser.id },
          data: {
            passwordHash: nextHash,
            mustChangePassword: false,
            passwordChangedAt: now,
            tokenVersion: nextTokenVersion,
          },
        }),
      ]);

      // Issue fresh session for the active browser after terminating all other sessions
      const { jwt } = await createSessionAndJwt({
        user: {
          id: dbUser.id,
          loginId: dbUser.loginId,
          role: auth.user.role,
          roles: auth.user.roles,
          tokenVersion: nextTokenVersion,
          mustChangePassword: false,
        },
        activeRole: auth.user.activeRole,
        userAgent: req.headers.get("user-agent"),
        ipAddress: auth.ipAddress,
      });

      await writeAuditLog({
        actorUserId: dbUser.id,
        actorLoginId: dbUser.loginId,
        actorName: dbUser.name,
        actorRole: auth.user.activeRole,
        targetUserId: dbUser.id,
        targetLoginId: dbUser.loginId,
        action: "PASSWORD_CHANGED",
        module: "Auth",
        summary: `Password rotated for ${dbUser.loginId}; prior sessions invalidated.`,
        ipAddress: auth.ipAddress,
      });

      const res = NextResponse.json({
        success: true,
        data: { redirectTo: "/" },
      });
      attachSessionCookie(res, jwt);
      return res;
    } catch (error) {
      console.error("[auth/change-password POST]", error);
      return NextResponse.json(
        { success: false, error: "Could not update password. Please try again." },
        { status: 500 }
      );
    }
  }
);
