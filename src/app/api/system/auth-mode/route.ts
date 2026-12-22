import { NextResponse } from "next/server";
import { getEffectiveSystemSettings } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

function sanitizeDbError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || "Unknown error");
  return raw
    .replace(/mongodb(?:\+srv)?:\/\/[^/\s]+/gi, "mongodb+srv://***:***@cluster")
    .replace(/\s+/g, " ")
    .slice(0, 220);
}

export async function GET() {
  try {
    const settings = await getEffectiveSystemSettings();
    const requireAuth = Boolean(settings.requireAuth);
    return NextResponse.json({
      success: true,
      data: {
        requireAuth,
        setupMode: !requireAuth,
        portalName: settings.portalName || "CSE Nexus",
        dbConnected: true,
        dbError: null,
      },
    });
  } catch (err) {
    const sanitized = sanitizeDbError(err);
    console.error("[system/auth-mode GET]", sanitized);
    const hasEnv = Boolean(process.env.DATABASE_URL || process.env.MONGODB_URI);
    const hint = !hasEnv
      ? "DATABASE_URL / MONGODB_URI is not configured in Vercel Environment Variables."
      : `MongoDB connection error (${sanitized}). Ensure Atlas Network Access allows 0.0.0.0/0 for Vercel.`;
    return NextResponse.json({
      success: true,
      data: {
        requireAuth: false,
        setupMode: true,
        portalName: "CSE Nexus",
        dbConnected: false,
        dbError: hint,
      },
    });
  }
}
