import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, writeAuditLog } from "@/lib/auth-server";
import { authorizeTargetManagement, OnboardingError } from "@/lib/onboarding-service";
import { generateUniqueLoginId, OnboardTargetRole } from "@/lib/id-generator";
import { generateTempPassword, hashPassword } from "@/lib/security";

export const POST = withAuth(async (req: NextRequest, auth) => {
  try {
    const userId = req.nextUrl.pathname.split("/").at(-2);
    if (!userId) {
      return NextResponse.json({ success: false, error: "User ID missing." }, { status: 400 });
    }

    const target = await authorizeTargetManagement(auth, userId);
    const deptCode =
      target.hodProfile?.department.code ||
      target.facultyProfile?.departmentRel.code ||
      target.studentProfile?.departmentRel.code;

    if (!deptCode) {
      return NextResponse.json(
        { success: false, error: "Cannot resolve department code for credential regeneration." },
        { status: 400 }
      );
    }

    const previousLoginId = target.loginId;
    const { loginId: nextLoginId } = await generateUniqueLoginId({
      role: target.role as OnboardTargetRole,
      deptCode,
      admissionYear: target.studentProfile?.admissionYear,
    });

    const tempPassword = generateTempPassword(12);
    const passwordHash = await hashPassword(tempPassword);
    const now = new Date();

    await prisma.$transaction(async (tx) => {
      await tx.session.updateMany({
        where: { userId: target.id, revokedAt: null },
        data: { revokedAt: now },
      });

      await tx.user.update({
        where: { id: target.id },
        data: {
          loginId: nextLoginId,
          passwordHash,
          mustChangePassword: true,
          tokenVersion: { increment: 1 },
          failedLoginAttempts: 0,
          lockedUntil: null,
        },
      });

      if (target.role === "FACULTY" && target.facultyProfile) {
        await tx.faculty.update({
          where: { userId: target.id },
          data: { employeeId: nextLoginId },
        });
      }

      if (target.role === "STUDENT" && target.studentProfile) {
        await tx.student.update({
          where: { userId: target.id },
          data: { usn: nextLoginId },
        });
      }
    });

    await writeAuditLog({
      actorUserId: auth.user.id,
      actorLoginId: auth.user.loginId,
      actorName: auth.user.name,
      actorRole: auth.user.activeRole,
      targetUserId: target.id,
      targetLoginId: nextLoginId,
      action: "CREDENTIALS_REGENERATED",
      module: "Onboarding/Credentials",
      summary: `Regenerated login credentials for ${target.name}: ${previousLoginId} -> ${nextLoginId}`,
      metadata: { previousLoginId, nextLoginId },
      ipAddress: auth.ipAddress,
    });

    return NextResponse.json({
      success: true,
      data: {
        userId: target.id,
        loginId: nextLoginId,
        name: target.name,
        email: target.email,
        role: target.role,
        tempPassword,
        departmentName:
          target.hodProfile?.department.name ||
          target.facultyProfile?.departmentRel.name ||
          target.studentProfile?.departmentRel.name ||
          "Institution",
        emailDispatched: false,
        emailNote: "Login ID and password rotated. Share the one-time slip securely.",
      },
    });
  } catch (err) {
    if (err instanceof OnboardingError) {
      return NextResponse.json({ success: false, error: err.message }, { status: err.statusCode });
    }
    console.error("[onboarding/regenerate-credentials POST]", err);
    return NextResponse.json(
      { success: false, error: "Failed to regenerate login credentials." },
      { status: 500 }
    );
  }
});
