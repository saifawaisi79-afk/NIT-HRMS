import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, writeAuditLog } from "@/lib/auth-server";
import { z } from "zod";

const assignSchema = z.object({
  facultyId: z.string().min(1, "Faculty member is required."),
  isClassAdvisor: z.boolean().optional(),
});

export const POST = withAuth(
  { roles: ["ADMIN", "HOD"] },
  async (req: NextRequest, auth) => {
    const segments = req.nextUrl.pathname.split("/");
    const sectionId = segments.at(-2);
    if (!sectionId) {
      return NextResponse.json({ success: false, error: "Section ID missing." }, { status: 400 });
    }

    const body = await req.json().catch(() => null);
    const parsed = assignSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid input." },
        { status: 400 }
      );
    }

    const [section, faculty] = await Promise.all([
      prisma.section.findUnique({ where: { id: sectionId } }),
      prisma.faculty.findUnique({
        where: { id: parsed.data.facultyId },
        include: { user: { select: { status: true } } },
      }),
    ]);

    if (!section || !faculty) {
      return NextResponse.json(
        { success: false, error: "Section or Faculty member not found." },
        { status: 404 }
      );
    }

    if (auth.user.activeRole === "HOD" && section.departmentId !== auth.scope.departmentId) {
      return NextResponse.json(
        { success: false, error: "Cannot manage section outside your department." },
        { status: 403 }
      );
    }

    if (faculty.departmentId !== section.departmentId) {
      return NextResponse.json(
        { success: false, error: "Faculty member does not belong to this section's department." },
        { status: 400 }
      );
    }

    if (faculty.user.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, error: "Cannot assign an inactive faculty account." },
        { status: 400 }
      );
    }

    const assignment = await prisma.facultySectionAssignment.upsert({
      where: {
        facultyId_sectionId: {
          facultyId: faculty.id,
          sectionId: section.id,
        },
      },
      update: {
        isClassAdvisor: parsed.data.isClassAdvisor ?? false,
      },
      create: {
        facultyId: faculty.id,
        sectionId: section.id,
        isClassAdvisor: parsed.data.isClassAdvisor ?? false,
        assignedById: auth.user.id,
      },
    });

    await writeAuditLog({
      actorUserId: auth.user.id,
      actorLoginId: auth.user.loginId,
      actorName: auth.user.name,
      actorRole: auth.user.activeRole,
      action: "MASTER_UPDATED",
      module: "Masters/Sections",
      summary: `Assigned faculty ${faculty.employeeId} (${faculty.name}) to section ${section.name}`,
      ipAddress: auth.ipAddress,
    });

    return NextResponse.json({ success: true, data: assignment });
  }
);

export const DELETE = withAuth(
  { roles: ["ADMIN", "HOD"] },
  async (req: NextRequest, auth) => {
    const segments = req.nextUrl.pathname.split("/");
    const sectionId = segments.at(-2);
    const facultyId = req.nextUrl.searchParams.get("facultyId");
    if (!sectionId || !facultyId) {
      return NextResponse.json(
        { success: false, error: "Section ID and facultyId are required." },
        { status: 400 }
      );
    }

    const section = await prisma.section.findUnique({ where: { id: sectionId } });
    if (!section) {
      return NextResponse.json({ success: false, error: "Section not found." }, { status: 404 });
    }

    if (auth.user.activeRole === "HOD" && section.departmentId !== auth.scope.departmentId) {
      return NextResponse.json(
        { success: false, error: "Cannot manage section outside your department." },
        { status: 403 }
      );
    }

    await prisma.facultySectionAssignment.deleteMany({
      where: { sectionId, facultyId },
    });

    await writeAuditLog({
      actorUserId: auth.user.id,
      actorLoginId: auth.user.loginId,
      actorName: auth.user.name,
      actorRole: auth.user.activeRole,
      action: "MASTER_UPDATED",
      module: "Masters/Sections",
      summary: `Removed faculty assignment (${facultyId}) from section ${section.name}`,
      ipAddress: auth.ipAddress,
    });

    return NextResponse.json({ success: true });
  }
);
