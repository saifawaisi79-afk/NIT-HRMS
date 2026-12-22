import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, writeAuditLog } from "@/lib/auth-server";
import { sectionCreateSchema } from "@/lib/schemas";

export const GET = withAuth(async (_req: NextRequest, auth) => {
  const where: Record<string, unknown> = {};

  if (auth.user.activeRole === "HOD") {
    where.departmentId = auth.scope.departmentId || "__none__";
  } else if (auth.user.activeRole === "FACULTY") {
    // Faculty can view sections they are assigned to
    where.id = { in: auth.scope.assignedSectionIds };
  } else if (auth.user.activeRole === "STUDENT") {
    where.id = auth.scope.studentSectionId || "__none__";
  }

  const sections = await prisma.section.findMany({
    where,
    orderBy: [{ semester: "asc" }, { name: "asc" }],
    include: {
      department: { select: { id: true, code: true, name: true } },
      academicYear: { select: { id: true, label: true, isCurrent: true } },
      facultyAssignments: {
        include: {
          faculty: {
            select: {
              id: true,
              employeeId: true,
              name: true,
              email: true,
              designation: true,
            },
          },
        },
      },
      _count: { select: { students: true } },
    },
  });

  return NextResponse.json({ success: true, data: sections });
});

export const POST = withAuth(
  { roles: ["ADMIN", "HOD"] },
  async (req: NextRequest, auth) => {
    const body = await req.json().catch(() => null);
    const parsed = sectionCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid section input." },
        { status: 400 }
      );
    }

    // HOD can create sections ONLY within their own department
    const targetDeptId =
      auth.user.activeRole === "HOD"
        ? auth.scope.departmentId
        : parsed.data.departmentId;

    if (!targetDeptId) {
      return NextResponse.json(
        { success: false, error: "Department scope could not be resolved." },
        { status: 400 }
      );
    }

    if (auth.user.activeRole === "HOD" && parsed.data.departmentId !== targetDeptId) {
      return NextResponse.json(
        { success: false, error: "HOD cannot create sections for another department." },
        { status: 403 }
      );
    }

    const [dept, acadYear] = await Promise.all([
      prisma.department.findUnique({ where: { id: targetDeptId } }),
      prisma.academicYear.findUnique({ where: { id: parsed.data.academicYearId } }),
    ]);

    if (!dept || !acadYear) {
      return NextResponse.json(
        { success: false, error: "Department or Academic Year not found." },
        { status: 404 }
      );
    }

    const duplicate = await prisma.section.findFirst({
      where: {
        departmentId: targetDeptId,
        academicYearId: acadYear.id,
        semester: parsed.data.semester,
        name: parsed.data.name,
      },
    });

    if (duplicate) {
      return NextResponse.json(
        {
          success: false,
          error: `Section ${parsed.data.name} (Sem ${parsed.data.semester}) already exists for ${dept.code} (${acadYear.label}).`,
        },
        { status: 409 }
      );
    }

    const created = await prisma.section.create({
      data: {
        name: parsed.data.name,
        semester: parsed.data.semester,
        departmentId: targetDeptId,
        academicYearId: acadYear.id,
        capacity: parsed.data.capacity || null,
      },
      include: {
        department: { select: { id: true, code: true, name: true } },
        academicYear: { select: { id: true, label: true, isCurrent: true } },
      },
    });

    await writeAuditLog({
      actorUserId: auth.user.id,
      actorLoginId: auth.user.loginId,
      actorName: auth.user.name,
      actorRole: auth.user.activeRole,
      action: "MASTER_CREATED",
      module: "Masters/Sections",
      summary: `Created section ${dept.code} Sem ${created.semester} ${created.name} (${acadYear.label})`,
      ipAddress: auth.ipAddress,
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  }
);
