import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, writeAuditLog } from "@/lib/auth-server";
import { updateSettingsSchema } from "@/lib/schemas";
import { isEmailDeliveryConfigured } from "@/lib/mailer";

function isAuthSecretReady() {
  if (process.env.NODE_ENV !== "production") return true;
  return Boolean(process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 32);
}

export const GET = withAuth(async (_req: NextRequest, auth) => {
  const settings = await prisma.systemSettings.upsert({
    where: { key: "default" },
    update: {},
    create: { key: "default" },
  });

  return NextResponse.json({
    success: true,
    data: {
      ...settings,
      smtpConfigured: isEmailDeliveryConfigured(),
      authSecretConfigured: isAuthSecretReady(),
      canEdit: auth.user.activeRole === "ADMIN",
    },
  });
});

export const PATCH = withAuth(
  { roles: ["ADMIN"] },
  async (req: NextRequest, auth) => {
    const body = await req.json().catch(() => null);
    const parsed = updateSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Invalid settings payload.",
        },
        { status: 400 }
      );
    }

    if (parsed.data.requireAuth === true && !isAuthSecretReady()) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Configure a 32+ character AUTH_SECRET environment variable in your deployment before enabling regular login enforcement.",
        },
        { status: 400 }
      );
    }

    const updated = await prisma.systemSettings.upsert({
      where: { key: "default" },
      update: {
        ...parsed.data,
        ...(auth.user.id.startsWith("setup-") ? {} : { updatedById: auth.user.id }),
      },
      create: {
        key: "default",
        ...parsed.data,
        ...(auth.user.id.startsWith("setup-") ? {} : { updatedById: auth.user.id }),
      },
    });

    await writeAuditLog({
      actorUserId: auth.user.id.startsWith("setup-") ? null : auth.user.id,
      actorLoginId: auth.user.loginId,
      actorName: auth.user.name,
      actorRole: auth.user.activeRole,
      action: "SETTINGS_UPDATED",
      module: "Settings",
      summary: `Updated institutional settings (college code: ${updated.collegeCode}, requireAuth: ${updated.requireAuth}).`,
      metadata: {
        collegeCode: updated.collegeCode,
        studentIdFormat: updated.studentIdFormat,
        facultyIdFormat: updated.facultyIdFormat,
        hodIdFormat: updated.hodIdFormat,
        requireAuth: updated.requireAuth,
      },
      ipAddress: auth.ipAddress,
    });

    return NextResponse.json({ success: true, data: updated });
  }
);
