import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/api-auth";
import { z } from "zod";

const createLeaveSchema = z.object({
  leaveType: z.string().min(2),
  startDate: z.string().min(4),
  endDate: z.string().min(4),
  reason: z.string().trim().min(5, "Please describe the reason for leave.").max(500),
});

const patchLeaveSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["Approved", "Rejected", "Pending"]),
  remarks: z.string().max(300).optional(),
});

export const GET = requireRole(
  ["Student", "Faculty", "HOD", "Administration"],
  async (_req: NextRequest, role, auth) => {
    try {
      if (role === "Administration") {
        const leaves = await prisma.leaveRequest.findMany({ orderBy: { appliedAt: "desc" } });
        return NextResponse.json({ success: true, data: leaves, role });
      }
      if (role === "HOD") {
        const leaves = await prisma.leaveRequest.findMany({
          where: { departmentId: auth.scope.departmentId || "__none__" },
          orderBy: { appliedAt: "desc" },
        });
        return NextResponse.json({ success: true, data: leaves, role });
      }
      const leaves = await prisma.leaveRequest.findMany({
        where: { applicantUserId: auth.user.id },
        orderBy: { appliedAt: "desc" },
      });
      return NextResponse.json({ success: true, data: leaves, role });
    } catch {
      return NextResponse.json(
        { success: false, error: "Failed to fetch leaves" },
        { status: 500 }
      );
    }
  }
);

export const POST = requireRole(
  ["Student", "Faculty", "HOD", "Administration"],
  async (req: NextRequest, role, auth) => {
    try {
      const body = await req.json().catch(() => null);
      const parsed = createLeaveSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, error: parsed.error.issues[0]?.message || "Invalid leave application." },
          { status: 400 }
        );
      }

      const start = new Date(parsed.data.startDate);
      const end = new Date(parsed.data.endDate);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
        return NextResponse.json(
          { success: false, error: "End date must be on or after start date." },
          { status: 400 }
        );
      }

      const daysCount = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000) + 1);
      const applicantType = role === "Student" ? "STUDENT" : role === "Faculty" ? "FACULTY" : role.toUpperCase();

      const newLeave = await prisma.leaveRequest.create({
        data: {
          applicantType,
          applicantName: auth.user.name,
          applicantId: auth.scope.studentUsn || auth.scope.facultyEmpId || auth.user.loginId,
          applicantUserId: auth.user.id,
          departmentId: auth.scope.departmentId,
          leaveType: parsed.data.leaveType,
          startDate: parsed.data.startDate,
          endDate: parsed.data.endDate,
          daysCount,
          reason: parsed.data.reason,
          status: "Pending",
        },
      });
      return NextResponse.json({ success: true, data: newLeave }, { status: 201 });
    } catch {
      return NextResponse.json(
        { success: false, error: "Failed to submit leave" },
        { status: 500 }
      );
    }
  }
);

export const PATCH = requireRole(["HOD", "Administration"], async (req: NextRequest, role, auth) => {
  try {
    const body = await req.json().catch(() => null);
    const parsed = patchLeaveSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: "Invalid leave update." }, { status: 400 });
    }

    const existing = await prisma.leaveRequest.findUnique({ where: { id: parsed.data.id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: "Leave request not found." }, { status: 404 });
    }

    if (existing.applicantUserId === auth.user.id) {
      return NextResponse.json(
        { success: false, error: "You cannot approve or reject your own leave request." },
        { status: 403 }
      );
    }

    if (role === "HOD" && existing.departmentId !== auth.scope.departmentId) {
      return NextResponse.json(
        { success: false, error: "HOD can only review leave requests inside their department." },
        { status: 403 }
      );
    }

    const updated = await prisma.leaveRequest.update({
      where: { id: existing.id },
      data: {
        status: parsed.data.status,
        adminRemarks: parsed.data.remarks || `${parsed.data.status} by ${auth.user.name}`,
        reviewedById: auth.user.id,
        reviewedAt: new Date(),
      },
    });
    return NextResponse.json({ success: true, data: updated });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to update leave status" },
      { status: 500 }
    );
  }
});
