import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  attachSetupPortalCookie,
  clearSessionCookie,
  extractClientIp,
  getEffectiveSystemSettings,
  resolveSetupPortalSession,
  verifyCsrfOrigin,
  writeAuditLog,
} from "@/lib/auth-server";
import { roleToPortal, type PortalType } from "@/lib/roles";

const directEntrySchema = z.object({
  portal: z.enum(["Student", "Faculty", "HOD", "Administration", "IT"]),
});

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json(
      { success: false, error: "Invalid request origin." },
      { status: 403 }
    );
  }

  try {
    const settings = await getEffectiveSystemSettings();
    if (Boolean(settings.requireAuth)) {
      const denied = NextResponse.json(
        {
          success: false,
          code: "AUTH_REQUIRED",
          error: "Direct entry is disabled because regular authentication is enforced.",
        },
        { status: 403 }
      );
      clearSessionCookie(denied);
      return denied;
    }

    const body = await req.json().catch(() => null);
    const parsed = directEntrySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Select a valid portal to continue." },
        { status: 400 }
      );
    }

    const portal = parsed.data.portal as PortalType;
    const ipAddress = extractClientIp(req);
    const ctx = await resolveSetupPortalSession(portal, ipAddress);

    await writeAuditLog({
      actorUserId: ctx.user.id.startsWith("setup-") ? null : ctx.user.id,
      actorLoginId: ctx.user.loginId,
      actorName: ctx.user.name,
      actorRole: ctx.user.activeRole,
      action: "DIRECT_ENTRY_USED",
      module: "Auth",
      summary: `Entered ${portal} Portal in open setup mode (${ctx.user.loginId}).`,
      ipAddress,
    });

    const res = NextResponse.json({
      success: true,
      data: {
        user: {
          ...ctx.user,
          portal: roleToPortal(ctx.user.activeRole),
        },
        scope: ctx.scope,
        setupMode: true,
        requireAuth: false,
        redirectTo: "/",
      },
    });

    attachSetupPortalCookie(res, portal);
    return res;
  } catch (err) {
    const sanitized = (err instanceof Error ? err.message : String(err || ""))
      .replace(/mongodb(?:\+srv)?:\/\/[^/\s]+/gi, "mongodb+srv://***:***@cluster")
      .replace(/\s+/g, " ")
      .slice(0, 200);
    console.error("[auth/direct-entry POST]", sanitized);
    const hasDbEnv = Boolean(process.env.DATABASE_URL || process.env.MONGODB_URI);
    const message = !hasDbEnv
      ? "Database environment variable missing on deployment: set DATABASE_URL (or MONGODB_URI) in Vercel Project Settings."
      : `Database connection error (${sanitized}). Check Atlas credentials and allow 0.0.0.0/0 in Atlas Network Access.`;
    return NextResponse.json(
      { success: false, error: message },
      { status: 503 }
    );
  }
}
