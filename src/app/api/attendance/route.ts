import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/api-auth";
import { z } from "zod";

const markAttendanceSchema = z.object({
  studentId: z.string().min(1),
  subjectId: z.string().min(1),
  date: z.string().min(4),
  status: z.enum(["Present", "Absent", "Late", "On Duty"]),
  remarks: z.string().max(240).optional(),
});

export const GET = requireRole(
  ["Student", "Faculty", "HOD", "Administration", "IT"],
  async (_req: NextRequest, role, auth) => {
    try {
      const where: Record<string, unknown> = {};
      if (role === "Student") {
        if (!auth.scope.studentProfileId) {
          return NextResponse.json({ success: true, data: [], role });
        }
        where.studentId = auth.scope.studentProfileId;
      } else if (role === "Faculty") {
        if (auth.scope.assignedSectionIds.length === 0) {
          return NextResponse.json({ success: true, data: [], role });
        }
        where.student = { sectionId: { in: auth.scope.assignedSectionIds } };
      } else if (role === "HOD") {
        where.student = { departmentId: auth.scope.departmentId || "__none__" };
      }

      const attendance = await prisma.attendance.findMany({
        where,
        take: 300,
        include: {
          student: {
            select: {
              id: true,
              name: true,
              usn: true,
              semester: true,
              section: true,
            },
          },
          subject: true,
        },
        orderBy: { date: "desc" },
      });
      return NextResponse.json({ success: true, data: attendance, role });
    } catch {
      return NextResponse.json(
        { success: false, error: "Failed to fetch attendance" },
        { status: 500 }
      );
    }
  }
);

export const POST = requireRole(["Faculty", "HOD"], async (req: NextRequest, role, auth) => {
  try {
    const body = await req.json().catch(() => null);
    const parsed = markAttendanceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid attendance payload." },
        { status: 400 }
      );
    }

    const inputDate = new Date(parsed.data.date);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    if (Number.isNaN(inputDate.getTime()) || inputDate > endOfToday) {
      return NextResponse.json(
        { success: false, error: "Attendance date cannot be in the future." },
        { status: 400 }
      );
    }

    const student = await prisma.student.findUnique({ where: { id: parsed.data.studentId } });
    if (!student) {
      return NextResponse.json({ success: false, error: "Student not found." }, { status: 404 });
    }

    if (role === "Faculty" && !auth.scope.assignedSectionIds.includes(student.sectionId)) {
      return NextResponse.json(
        { success: false, error: "You can only mark attendance for students in your assigned sections." },
        { status: 403 }
      );
    }
    if (role === "HOD" && student.departmentId !== auth.scope.departmentId) {
      return NextResponse.json(
        { success: false, error: "Student does not belong to your department." },
        { status: 403 }
      );
    }

    const record = await prisma.attendance.create({
      data: {
        studentId: student.id,
        subjectId: parsed.data.subjectId,
        sectionId: student.sectionId,
        markedById: auth.user.id,
        date: parsed.data.date,
        status: parsed.data.status,
        remarks: parsed.data.remarks || null,
      },
    });
    return NextResponse.json({ success: true, data: record }, { status: 201 });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to record attendance" },
      { status: 500 }
    );
  }
});
