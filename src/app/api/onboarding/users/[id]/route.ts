import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, writeAuditLog } from "@/lib/auth-server";
import { authorizeTargetManagement, OnboardingError } from "@/lib/onboarding-service";
import { indianPhoneRegex, normalizeIndianPhone } from "@/lib/schemas";

const editUserSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().toLowerCase().email().optional(),
  phone: z
    .string()
    .trim()
    .refine((v) => indianPhoneRegex.test(v), "Invalid 10-digit Indian phone number.")
    .optional(),
  designation: z.string().trim().min(2).max(80).optional(),
  qualification: z.string().trim().min(2).max(120).optional(),
  specialization: z.string().trim().max(120).optional(),
  officeRoom: z.string().trim().max(40).optional(),
  guardianName: z.string().trim().max(100).optional(),
  guardianPhone: z
    .string()
    .trim()
    .refine((v) => indianPhoneRegex.test(v), "Invalid guardian phone number.")
    .optional(),
  category: z.string().trim().max(30).optional(),
});

export const PATCH = withAuth(async (req: NextRequest, auth) => {
  try {
    const userId = req.nextUrl.pathname.split("/").at(-1);
    if (!userId) {
      return NextResponse.json({ success: false, error: "User ID missing." }, { status: 400 });
    }

    const target = await authorizeTargetManagement(auth, userId);

    const body = await req.json().catch(() => null);
    const parsed = editUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.email && data.email !== target.email) {
      const clash = await prisma.user.findUnique({ where: { email: data.email } });
      if (clash && clash.id !== target.id) {
        return NextResponse.json(
          { success: false, error: "Email address is already in use." },
          { status: 409 }
        );
      }
    }

    const normalizedPhone = data.phone ? normalizeIndianPhone(data.phone) : undefined;
    if (normalizedPhone) {
      const digits = data.phone!.replace(/\D/g, "").slice(-10);
      const users = await prisma.user.findMany({
        where: { phone: { not: null }, id: { not: target.id } },
        select: { phone: true },
      });
      if (users.some((u) => u.phone && u.phone.replace(/\D/g, "").slice(-10) === digits)) {
        return NextResponse.json(
          { success: false, error: "Phone number is already registered to another user." },
          { status: 409 }
        );
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: target.id },
        data: {
          ...(data.name ? { name: data.name } : {}),
          ...(data.email ? { email: data.email } : {}),
          ...(normalizedPhone ? { phone: normalizedPhone } : {}),
          ...(data.officeRoom !== undefined ? { officeRoom: data.officeRoom } : {}),
        },
      });

      if (target.role === "HOD" && target.hodProfile) {
        await tx.hODProfile.update({
          where: { userId: target.id },
          data: {
            ...(data.designation ? { designation: data.designation } : {}),
            ...(data.officeRoom !== undefined ? { officeRoom: data.officeRoom } : {}),
          },
        });
      }

      if (target.role === "FACULTY" && target.facultyProfile) {
        await tx.faculty.update({
          where: { userId: target.id },
          data: {
            ...(data.name ? { name: data.name } : {}),
            ...(data.email ? { email: data.email } : {}),
            ...(normalizedPhone ? { phone: normalizedPhone } : {}),
            ...(data.designation ? { designation: data.designation } : {}),
            ...(data.qualification ? { qualification: data.qualification } : {}),
            ...(data.specialization !== undefined ? { specialization: data.specialization } : {}),
            ...(data.officeRoom !== undefined ? { officeRoom: data.officeRoom } : {}),
          },
        });
      }

      if (target.role === "STUDENT" && target.studentProfile) {
        await tx.student.update({
          where: { userId: target.id },
          data: {
            ...(data.name ? { name: data.name } : {}),
            ...(data.email ? { email: data.email } : {}),
            ...(normalizedPhone ? { phone: normalizedPhone } : {}),
            ...(data.guardianName ? { parentName: data.guardianName } : {}),
            ...(data.guardianPhone
              ? { parentPhone: normalizeIndianPhone(data.guardianPhone) }
              : {}),
            ...(data.category !== undefined ? { category: data.category } : {}),
          },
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
      action: "USER_EDITED",
      module: "Onboarding/Management",
      summary: `Updated profile details for ${target.loginId}`,
      metadata: data,
      ipAddress: auth.ipAddress,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof OnboardingError) {
      return NextResponse.json({ success: false, error: err.message }, { status: err.statusCode });
    }
    console.error("[onboarding/users PATCH]", err);
    return NextResponse.json({ success: false, error: "Failed to update user." }, { status: 500 });
  }
});
