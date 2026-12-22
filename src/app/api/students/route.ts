import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/api-auth";

export const GET = requireRole(
  ["Faculty", "HOD", "Administration", "IT"],
  async (_req: NextRequest, role, auth) => {
    try {
      const where: Record<string, unknown> = {};
      if (role === "Faculty") {
        if (auth.scope.assignedSectionIds.length === 0) {
          return NextResponse.json({ success: true, data: [], role });
        }
        where.sectionId = { in: auth.scope.assignedSectionIds };
      } else if (role === "HOD") {
        where.departmentId = auth.scope.departmentId || "__none__";
      }

      const students = await prisma.student.findMany({
        where,
        orderBy: { usn: "asc" },
        select: {
          id: true,
          userId: true,
          usn: true,
          name: true,
          email: true,
          year: true,
          semester: true,
          section: true,
          sectionId: true,
          departmentId: true,
          cgpa: true,
          attendanceRate: true,
          status: true,
          backlogs: true,
          phone: role === "Administration" || role === "HOD" || role === "Faculty",
          parentName: role === "Administration" || role === "HOD" || role === "Faculty",
          parentPhone: role === "Administration" || role === "Faculty",
          address: role === "Administration",
        },
      });
      return NextResponse.json({ success: true, data: students, role });
    } catch {
      return NextResponse.json(
        { success: false, error: "Failed to fetch students" },
        { status: 500 }
      );
    }
  }
);

export const POST = requireRole(["Faculty"], async () => {
  return NextResponse.json(
    {
      success: false,
      error: "Direct student creation is disabled. Use the /api/onboarding/students workflow.",
    },
    { status: 400 }
  );
});
