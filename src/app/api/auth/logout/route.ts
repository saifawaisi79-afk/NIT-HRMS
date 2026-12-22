import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  clearSessionCookie,
  getAuthenticatedSession,
  verifyCsrfOrigin,
  writeAuditLog,
} from "@/lib/auth-server";

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json(
      { success: false, error: "Invalid request origin." },
      { status: 403 }
    );
  }

  try {
    const auth = await getAuthenticatedSession(req);
    if (auth) {
      if (auth.sessionId !== "setup-session") {
        await prisma.session.update({
          where: { id: auth.sessionId },
          data: { revokedAt: new Date() },
        });
      }

      await writeAuditLog({
        actorUserId: auth.user.id.startsWith("setup-") ? null : auth.user.id,
        actorLoginId: auth.user.loginId,
        actorName: auth.user.name,
        actorRole: auth.user.activeRole,
        action: "LOGOUT",
        module: "Auth",
        summary: `User ${auth.user.loginId} signed out.`,
        ipAddress: auth.ipAddress,
      });
    }

    const res = NextResponse.json({ success: true });
    clearSessionCookie(res);
    return res;
  } catch (error) {
    console.error("[auth/logout POST]", error);
    const res = NextResponse.json({ success: true });
    clearSessionCookie(res);
    return res;
  }
}
