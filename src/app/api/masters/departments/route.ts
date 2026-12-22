import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, writeAuditLog } from "@/lib/auth-server";
import { departmentCreateSchema } from "@/lib/schemas";
import { z } from "zod";

export const GET = withAuth(async (_req: NextRequest, auth) => {
  const where: Record<string, unknown> = {};
  if (auth.user.activeRole !== "ADMIN" && auth.user.activeRole !== "IT") {
    if (auth.scope.departmentId) {
      where.id = auth.scope.departmentId;
    } else {
      return NextResponse.json({ success: true, data: [] });
    }
  }

  const departments = await prisma.department.findMany({
    where,
    orderBy: { code: "asc" },
    include: {
      hodProfiles: {
        where: { user: { status: "ACTIVE" } },
        take: 1,
        include: {
          user: { select: { id: true, loginId: true, name: true, email: true, status: true } },
        },
      },
      _count: {
        select: {
          facultyMembers: true,
          students: true,
          sections: true,
        },
      },
    },
  });

  return NextResponse.json({ success: true, data: departments });
});

export const POST = withAuth(
  { roles: ["ADMIN"] },
  async (req: NextRequest, auth) => {
    const body = await req.json().catch(() => null);
    const parsed = departmentCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid department details." },
        { status: 400 }
      );
    }

    const existing = await prisma.department.findFirst({
      where: {
        OR: [
          { code: parsed.data.code },
          { name: parsed.data.name },
        ],
      },
    });
    if (existing) {
      return NextResponse.json(
        { success: false, error: "A department with this code or name already exists." },
        { status: 409 }
      );
    }

    const dept = await prisma.department.create({
      data: {
        code: parsed.data.code,
        name: parsed.data.name,
        building: parsed.data.building || null,
        phone: parsed.data.phone || null,
        createdById: auth.user.id,
      },
    });

    await writeAuditLog({
      actorUserId: auth.user.id,
      actorLoginId: auth.user.loginId,
      actorName: auth.user.name,
      actorRole: auth.user.activeRole,
      action: "MASTER_CREATED",
      module: "Masters/Departments",
      summary: `Created department ${dept.code} — ${dept.name}`,
      metadata: { departmentId: dept.id, code: dept.code },
      ipAddress: auth.ipAddress,
    });

    return NextResponse.json({ success: true, data: dept }, { status: 201 });
  }
);

const patchDeptSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2).max(100).optional(),
  building: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(30).optional(),
  isActive: z.boolean().optional(),
});

export const PATCH = withAuth(
  { roles: ["ADMIN"] },
  async (req: NextRequest, auth) => {
    const body = await req.json().catch(() => null);
    const parsed = patchDeptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid update input." },
        { status: 400 }
      );
    }

    const { id, ...rest } = parsed.data;
    const dept = await prisma.department.findUnique({ where: { id } });
    if (!dept) {
      return NextResponse.json({ success: false, error: "Department not found." }, { status: 404 });
    }

    if (rest.isActive === false) {
      const [activeFaculty, activeStudents] = await Promise.all([
        prisma.faculty.count({ where: { departmentId: id } }),
        prisma.student.count({ where: { departmentId: id } }),
      ]);
      if (activeFaculty > 0 || activeStudents > 0) {
        return NextResponse.json(
          {
            success: false,
            error: `Cannot deactivate department with ${activeFaculty} faculty and ${activeStudents} enrolled students. Reassign them first.`,
          },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.department.update({
      where: { id },
      data: rest,
    });

    await writeAuditLog({
      actorUserId: auth.user.id,
      actorLoginId: auth.user.loginId,
      actorName: auth.user.name,
      actorRole: auth.user.activeRole,
      action: "MASTER_UPDATED",
      module: "Masters/Departments",
      summary: `Updated department ${updated.code}`,
      metadata: rest,
      ipAddress: auth.ipAddress,
    });

    return NextResponse.json({ success: true, data: updated });
  }
);
