import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, writeAuditLog } from "@/lib/auth-server";
import { authorizeTargetManagement, OnboardingError } from "@/lib/onboarding-service";

const statusSchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

export const POST = withAuth(async (req: NextRequest, auth) => {
  try {
    const userId = req.nextUrl.pathname.split("/").at(-2);
    if (!userId) {
      return NextResponse.json({ success: false, error: "User ID missing." }, { status: 400 });
    }

    const target = await authorizeTargetManagement(auth, userId);
    const body = await req.json().catch(() => null);
    const parsed = statusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Status must be ACTIVE or INACTIVE." },
        { status: 400 }
      );
    }

    const nextStatus = parsed.data.status;

    if (nextStatus === "INACTIVE" && target.status === "INACTIVE") {
      return NextResponse.json({ success: true, data: { status: "INACTIVE" } });
    }

    if (nextStatus === "INACTIVE") {
      // Dependent checks so deactivation never silently orphans data
      if (target.role === "FACULTY" && target.facultyProfile) {
        const assignedSections = target.facultyProfile.sectionAssignments;
        const assignedSubjects = target.facultyProfile.subjectsTaught;
        if (assignedSections.length > 0 || assignedSubjects.length > 0) {
          const sectionNames = assignedSections.map((a) => a.section.name).join(", ");
          return NextResponse.json(
            {
              success: false,
              error: `Cannot deactivate Faculty ${target.name} while assigned to ${assignedSections.length} section(s)${sectionNames ? ` (${sectionNames})` : ""} and ${assignedSubjects.length} subject(s). Reassign them in Masters > Sections first.`,
            },
            { status: 409 }
          );
        }
      }

      if (target.role === "HOD" && target.hodProfile) {
        const activeFacultyCount = await prisma.faculty.count({
          where: {
            departmentId: target.hodProfile.departmentId,
            user: { status: "ACTIVE" },
          },
        });
        if (activeFacultyCount > 0) {
          return NextResponse.json(
            {
              success: false,
              error: `Cannot deactivate HOD ${target.name} while department ${target.hodProfile.department.code} has ${activeFacultyCount} active faculty member(s). Deactivate or reassign department faculty first.`,
            },
            { status: 409 }
          );
        }
      }
    }

    if (nextStatus === "ACTIVE" && target.role === "HOD" && target.hodProfile) {
      const otherActiveHod = await prisma.hODProfile.findFirst({
        where: {
          departmentId: target.hodProfile.departmentId,
          userId: { not: target.id },
          user: { status: "ACTIVE" },
        },
      });
      if (otherActiveHod) {
        return NextResponse.json(
          {
            success: false,
            error: "Another active HOD is already assigned to this department. Deactivate them before reactivating.",
          },
          { status: 409 }
        );
      }
    }

    const now = new Date();
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: target.id },
        data: {
          status: nextStatus,
          ...(nextStatus === "INACTIVE"
            ? {
                deactivatedById: auth.user.id,
                deactivatedAt: now,
                tokenVersion: { increment: 1 },
              }
            : {
                deactivatedById: null,
                deactivatedAt: null,
              }),
        },
      });

      if (nextStatus === "INACTIVE") {
        await tx.session.updateMany({
          where: { userId: target.id, revokedAt: null },
          data: { revokedAt: now },
        });
      }

      if (target.role === "FACULTY" && target.facultyProfile) {
        await tx.faculty.update({
          where: { userId: target.id },
          data: { status: nextStatus === "ACTIVE" ? "Active" : "Inactive" },
        });
      }

      if (target.role === "STUDENT" && target.studentProfile) {
        await tx.student.update({
          where: { userId: target.id },
          data: { status: nextStatus === "ACTIVE" ? "Active" : "Inactive" },
        });
      }
    });

    await writeAuditLog({
      actorUserId: auth.user.id,
      actorLoginId: auth.user.loginId,
      actorName: auth.user.name,
      actorRole: auth.user.activeRole,
      targetUserId: target.id,
      targetLoginId: target.loginId,
      action: nextStatus === "ACTIVE" ? "USER_REACTIVATED" : "USER_DEACTIVATED",
      module: "Onboarding/Management",
      summary: `${nextStatus === "ACTIVE" ? "Reactivated" : "Deactivated"} ${target.role} ${target.name} (${target.loginId})`,
      ipAddress: auth.ipAddress,
    });

    return NextResponse.json({ success: true, data: { status: nextStatus } });
  } catch (err) {
    if (err instanceof OnboardingError) {
      return NextResponse.json({ success: false, error: err.message }, { status: err.statusCode });
    }
    console.error("[onboarding/status POST]", err);
    return NextResponse.json(
      { success: false, error: "Failed to change user status." },
      { status: 500 }
    );
  }
});
