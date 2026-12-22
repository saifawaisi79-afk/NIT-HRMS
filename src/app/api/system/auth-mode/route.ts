import { NextResponse } from "next/server";
import { getEffectiveSystemSettings } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await getEffectiveSystemSettings();
    return NextResponse.json({
      success: true,
      data: {
        requireAuth: Boolean(settings.requireAuth),
        setupMode: !settings.requireAuth,
        portalName: settings.portalName || "CSE Nexus",
      },
    });
  } catch (err) {
    console.error("[system/auth-mode GET]", err);
    return NextResponse.json({
      success: true,
      data: {
        requireAuth: false,
        setupMode: true,
        portalName: "CSE Nexus",
      },
    });
  }
}
