import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/auth-server";
import { createStudentAccount, OnboardingError } from "@/lib/onboarding-service";

export const GET = withAuth(
  { roles: ["FACULTY"] },
  async (_req: NextRequest, auth) => {
    if (auth.scope.assignedSectionIds.length === 0) {
      return NextResponse.json({ success: true, data: [] });
    }

    const students = await prisma.user.findMany({
      where: {
        role: "STUDENT",
        studentProfile: {
          sectionId: { in: auth.scope.assignedSectionIds },
        },
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        loginId: true,
        name: true,
        email: true,
        phone: true,
        status: true,
        mustChangePassword: true,
        lastLoginAt: true,
        createdAt: true,
        studentProfile: {
          select: {
            id: true,
            usn: true,
            admissionYear: true,
            semester: true,
            section: true,
            sectionId: true,
            dateOfBirth: true,
            parentName: true,
            parentPhone: true,
            category: true,
            departmentRel: { select: { id: true, code: true, name: true } },
            sectionRel: { select: { id: true, name: true, semester: true } },
          },
        },
      },
    });

    return NextResponse.json({ success: true, data: students });
  }
);

export const POST = withAuth(
  { roles: ["ADMIN", "HOD", "FACULTY", "STUDENT", "IT"] },
  async (req: NextRequest, auth) => {
    try {
      const body = await req.json().catch(() => null);
      const result = await createStudentAccount(auth, body, req.nextUrl.origin);
      return NextResponse.json({ success: true, data: result }, { status: 201 });
    } catch (err) {
      if (err instanceof OnboardingError) {
        return NextResponse.json({ success: false, error: err.message }, { status: err.statusCode });
      }
      console.error("[onboarding/students POST]", err);
      return NextResponse.json(
        { success: false, error: "Failed to onboard Student account." },
        { status: 500 }
      );
    }
  }
);
