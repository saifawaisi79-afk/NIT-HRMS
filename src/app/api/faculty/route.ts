import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/api-auth";

export const GET = requireRole(
  ["Faculty", "HOD", "Administration", "IT"],
  async (_req: NextRequest, role, auth) => {
    try {
      const where: Record<string, unknown> = {};
      if ((role === "Faculty" || role === "HOD") && auth.scope.departmentId) {
        where.departmentId = auth.scope.departmentId;
      }

      const faculty = await prisma.faculty.findMany({
        where,
        orderBy: { employeeId: "asc" },
        include: {
          subjectsTaught: true,
        },
      });

      const sanitized = faculty.map((f) => {
        if (role === "Faculty") {
          return {
            id: f.id,
            employeeId: f.employeeId,
            name: f.name,
            designation: f.designation,
            department: f.department,
            qualification: f.qualification,
            experienceYears: f.experienceYears,
            specialization: f.specialization,
            officeRoom: f.officeRoom,
            status: f.status,
            subjectsTaught: f.subjectsTaught,
            attendanceRate: f.attendanceRate,
            email: f.email,
            phone: undefined,
          };
        }
        return f;
      });

      return NextResponse.json({ success: true, data: sanitized, role });
    } catch {
      return NextResponse.json(
        { success: false, error: "Failed to fetch faculty" },
        { status: 500 }
      );
    }
  }
);

export const POST = requireRole(["HOD"], async () => {
  return NextResponse.json(
    {
      success: false,
      error: "Direct faculty creation is disabled. Use the /api/onboarding/faculty workflow.",
    },
    { status: 400 }
  );
});
