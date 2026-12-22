import { NextResponse } from "next/server";
import { getEffectiveSystemSettings } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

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
    const msg = err instanceof Error ? err.message : "Database unreachable";
    console.error("[system/auth-mode GET]", msg);
    const missingEnv =
      !process.env.DATABASE_URL && !process.env.MONGODB_URI
        ? "DATABASE_URL / MONGODB_URI is not configured in deployment environment variables."
        : "Cannot connect to MongoDB Atlas. Check DATABASE_URL / MONGODB_URI and Atlas Network Access (allow 0.0.0.0/0 for Vercel).";
    return NextResponse.json({
      success: true,
      data: {
        requireAuth: false,
        setupMode: true,
        portalName: "CSE Nexus",
        dbConnected: false,
        dbError: missingEnv,
      },
    });
  }
}
