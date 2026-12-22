import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/auth-server";
import { roleToPortal } from "@/lib/roles";

export const GET = withAuth(
  { allowMustChangePassword: true },
  async (_req: NextRequest, auth) => {
    const settings = await prisma.systemSettings.findUnique({
      where: { key: "default" },
      select: {
        institutionName: true,
        shortName: true,
        portalName: true,
        collegeCode: true,
        studentIdFormat: true,
        facultyIdFormat: true,
        hodIdFormat: true,
        minPasswordLength: true,
        emailEnabled: true,
        requireAuth: true,
      },
    });

    const requireAuth = Boolean(settings?.requireAuth);

    return NextResponse.json({
      success: true,
      data: {
        user: {
          ...auth.user,
          portal: roleToPortal(auth.user.activeRole),
        },
        scope: auth.scope,
        requireAuth,
        setupMode: !requireAuth,
        isSetupSession: auth.sessionId === "setup-session",
        settings: settings || {
          institutionName: "Navodaya Institute of Technology",
          shortName: "NIT",
          portalName: "CSE Nexus",
          collegeCode: "1NT",
          studentIdFormat: "{COLLEGE}{YY}{DEPT}{SEQ:3}",
          facultyIdFormat: "NIT-{DEPT}-F-{SEQ:3}",
          hodIdFormat: "NIT-{DEPT}-H-{SEQ:3}",
          minPasswordLength: 10,
          emailEnabled: false,
          requireAuth: false,
        },
      },
    });
  }
);
