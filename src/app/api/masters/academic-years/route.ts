import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, writeAuditLog } from "@/lib/auth-server";
import { academicYearCreateSchema } from "@/lib/schemas";
import { z } from "zod";

export const GET = withAuth(async () => {
  const years = await prisma.academicYear.findMany({
    orderBy: { label: "desc" },
    include: {
      _count: { select: { sections: true, students: true } },
    },
  });
  return NextResponse.json({ success: true, data: years });
});

export const POST = withAuth(
  { roles: ["ADMIN"] },
  async (req: NextRequest, auth) => {
    const body = await req.json().catch(() => null);
    const parsed = academicYearCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid academic year." },
        { status: 400 }
      );
    }

    if (new Date(parsed.data.endDate) <= new Date(parsed.data.startDate)) {
      return NextResponse.json(
        { success: false, error: "End date must be after start date." },
        { status: 400 }
      );
    }

    const exists = await prisma.academicYear.findUnique({
      where: { label: parsed.data.label },
    });
    if (exists) {
      return NextResponse.json(
        { success: false, error: `Academic year ${parsed.data.label} already exists.` },
        { status: 409 }
      );
    }

    const shouldBeCurrent = parsed.data.isCurrent ?? false;
    if (shouldBeCurrent) {
      await prisma.academicYear.updateMany({
        where: { isCurrent: true },
        data: { isCurrent: false },
      });
    }

    const created = await prisma.academicYear.create({
      data: {
        label: parsed.data.label,
        startDate: parsed.data.startDate,
        endDate: parsed.data.endDate,
        activeSemesterType: parsed.data.activeSemesterType,
        isCurrent: shouldBeCurrent,
        createdById: auth.user.id,
      },
    });

    await writeAuditLog({
      actorUserId: auth.user.id,
      actorLoginId: auth.user.loginId,
      actorName: auth.user.name,
      actorRole: auth.user.activeRole,
      action: "MASTER_CREATED",
      module: "Masters/AcademicYears",
      summary: `Created academic year ${created.label} (${created.activeSemesterType})`,
      ipAddress: auth.ipAddress,
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  }
);

const patchYearSchema = z.object({
  id: z.string().min(1),
  activeSemesterType: z.enum(["ODD", "EVEN"]).optional(),
  isCurrent: z.boolean().optional(),
});

export const PATCH = withAuth(
  { roles: ["ADMIN"] },
  async (req: NextRequest, auth) => {
    const body = await req.json().catch(() => null);
    const parsed = patchYearSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid update payload." },
        { status: 400 }
      );
    }

    const { id, isCurrent, activeSemesterType } = parsed.data;
    if (isCurrent) {
      await prisma.academicYear.updateMany({
        where: { isCurrent: true },
        data: { isCurrent: false },
      });
    }

    const updated = await prisma.academicYear.update({
      where: { id },
      data: {
        ...(isCurrent !== undefined ? { isCurrent } : {}),
        ...(activeSemesterType ? { activeSemesterType } : {}),
      },
    });

    await writeAuditLog({
      actorUserId: auth.user.id,
      actorLoginId: auth.user.loginId,
      actorName: auth.user.name,
      actorRole: auth.user.activeRole,
      action: "MASTER_UPDATED",
      module: "Masters/AcademicYears",
      summary: `Updated academic year ${updated.label}`,
      ipAddress: auth.ipAddress,
    });

    return NextResponse.json({ success: true, data: updated });
  }
);
