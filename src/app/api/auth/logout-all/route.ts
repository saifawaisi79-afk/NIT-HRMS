import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clearSessionCookie, withAuth, writeAuditLog } from "@/lib/auth-server";

export const POST = withAuth(
  { allowMustChangePassword: true },
  async (_req: NextRequest, auth) => {
    const now = new Date();
    if (!auth.user.id.startsWith("setup-")) {
      await prisma.$transaction([
        prisma.session.updateMany({
          where: { userId: auth.user.id, revokedAt: null },
          data: { revokedAt: now },
        }),
        prisma.user.update({
          where: { id: auth.user.id },
          data: { tokenVersion: { increment: 1 } },
        }),
      ]);
    }

    await writeAuditLog({
      actorUserId: auth.user.id.startsWith("setup-") ? null : auth.user.id,
      actorLoginId: auth.user.loginId,
      actorName: auth.user.name,
      actorRole: auth.user.activeRole,
      action: "LOGOUT_ALL",
      module: "Auth",
      summary: `Revoked all active sessions for ${auth.user.loginId}`,
      ipAddress: auth.ipAddress,
    });

    const res = NextResponse.json({ success: true });
    clearSessionCookie(res);
    return res;
  }
);
