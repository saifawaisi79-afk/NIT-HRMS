import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { attachSessionCookie, withAuth, writeAuditLog } from "@/lib/auth-server";
import { signSessionJwt, SESSION_COOKIE_NAME, verifySessionJwt } from "@/lib/session";
import type { DbRole } from "@/lib/roles";

const switchSchema = z.object({
  role: z.enum(["ADMIN", "HOD", "FACULTY", "STUDENT", "IT"]),
});

export const POST = withAuth(async (req: NextRequest, auth) => {
  const body = await req.json().catch(() => null);
  const parsed = switchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "Invalid target role." },
      { status: 400 }
    );
  }

  const targetRole = parsed.data.role as DbRole;
  if (!auth.user.roles.includes(targetRole)) {
    return NextResponse.json(
      { success: false, error: "You are not assigned to this role." },
      { status: 403 }
    );
  }

  const currentCookie = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const decoded = currentCookie ? await verifySessionJwt(currentCookie) : null;
  if (!decoded) {
    return NextResponse.json({ success: false, error: "Invalid session." }, { status: 401 });
  }

  const nextJwt = await signSessionJwt({
    ...decoded,
    activeRole: targetRole,
  });

  await writeAuditLog({
    actorUserId: auth.user.id,
    actorLoginId: auth.user.loginId,
    actorName: auth.user.name,
    actorRole: auth.user.activeRole,
    action: "ROLE_SWITCHED",
    module: "Auth",
    summary: `Switched active workspace role to ${targetRole}`,
    ipAddress: auth.ipAddress,
  });

  const res = NextResponse.json({ success: true, activeRole: targetRole });
  attachSessionCookie(res, nextJwt);
  return res;
});
