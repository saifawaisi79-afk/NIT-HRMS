import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, writeAuditLog } from "@/lib/auth-server";
import { authorizeTargetManagement, OnboardingError } from "@/lib/onboarding-service";
import { generateTempPassword, hashPassword } from "@/lib/security";
import { isEmailDeliveryConfigured, sendTransactionalEmail } from "@/lib/mailer";

export const POST = withAuth(async (req: NextRequest, auth) => {
  try {
    const userId = req.nextUrl.pathname.split("/").at(-2);
    if (!userId) {
      return NextResponse.json({ success: false, error: "User ID missing." }, { status: 400 });
    }

    const target = await authorizeTargetManagement(auth, userId);
    const body = await req.json().catch(() => ({}));
    const sendEmail = Boolean(body?.sendEmail);

    const tempPassword = generateTempPassword(12);
    const passwordHash = await hashPassword(tempPassword);
    const now = new Date();

    await prisma.$transaction([
      prisma.session.updateMany({
        where: { userId: target.id, revokedAt: null },
        data: { revokedAt: now },
      }),
      prisma.user.update({
        where: { id: target.id },
        data: {
          passwordHash,
          mustChangePassword: true,
          tokenVersion: { increment: 1 },
          failedLoginAttempts: 0,
          lockedUntil: null,
        },
      }),
    ]);

    let emailDispatched = false;
    let emailNote = "Share the temporary password once via the credential slip.";
    if (sendEmail) {
      const settings = await prisma.systemSettings.findUnique({ where: { key: "default" } });
      if (settings?.emailEnabled && isEmailDeliveryConfigured()) {
        const mailRes = await sendTransactionalEmail({
          to: target.email,
          subject: `${settings.portalName} — Temporary Password Reset`,
          text: `Hello ${target.name},\n\nYour password has been reset by ${auth.user.name}.\nPortal: ${req.nextUrl.origin}/login\nLogin ID: ${target.loginId}\nNew Temporary Password: ${tempPassword}\n\nPlease change this password on your next sign-in.`,
        });
        emailDispatched = mailRes.sent;
        emailNote = mailRes.sent ? `Reset credentials emailed to ${target.email}.` : mailRes.reason || emailNote;
      }
    }

    await writeAuditLog({
      actorUserId: auth.user.id,
      actorLoginId: auth.user.loginId,
      actorName: auth.user.name,
      actorRole: auth.user.activeRole,
      targetUserId: target.id,
      targetLoginId: target.loginId,
      action: "PASSWORD_RESET",
      module: "Onboarding/Credentials",
      summary: `Reset temporary password for ${target.name} (${target.loginId})`,
      ipAddress: auth.ipAddress,
    });

    return NextResponse.json({
      success: true,
      data: {
        userId: target.id,
        loginId: target.loginId,
        name: target.name,
        email: target.email,
        role: target.role,
        tempPassword,
        departmentName:
          target.hodProfile?.department.name ||
          target.facultyProfile?.departmentRel.name ||
          target.studentProfile?.departmentRel.name ||
          "Institution",
        emailDispatched,
        emailNote,
      },
    });
  } catch (err) {
    if (err instanceof OnboardingError) {
      return NextResponse.json({ success: false, error: err.message }, { status: err.statusCode });
    }
    console.error("[onboarding/reset-password POST]", err);
    return NextResponse.json(
      { success: false, error: "Failed to reset user password." },
      { status: 500 }
    );
  }
});
