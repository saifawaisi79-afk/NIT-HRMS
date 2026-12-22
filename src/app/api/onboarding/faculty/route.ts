import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/auth-server";
import { createFacultyAccount, OnboardingError } from "@/lib/onboarding-service";

export const GET = withAuth(
  { roles: ["HOD"] },
  async (_req: NextRequest, auth) => {
    if (!auth.scope.departmentId) {
      return NextResponse.json({ success: true, data: [] });
    }

    const faculty = await prisma.user.findMany({
      where: {
        role: "FACULTY",
        departmentId: auth.scope.departmentId,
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
        facultyProfile: {
          select: {
            id: true,
            employeeId: true,
            designation: true,
            qualification: true,
            specialization: true,
            officeRoom: true,
            joiningDate: true,
            departmentRel: { select: { id: true, code: true, name: true } },
            sectionAssignments: {
              select: {
                section: { select: { id: true, name: true, semester: true } },
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ success: true, data: faculty });
  }
);

export const POST = withAuth(
  { roles: ["ADMIN", "HOD", "FACULTY", "STUDENT", "IT"] },
  async (req: NextRequest, auth) => {
    try {
      const body = await req.json().catch(() => null);
      const result = await createFacultyAccount(auth, body, req.nextUrl.origin);
      return NextResponse.json({ success: true, data: result }, { status: 201 });
    } catch (err) {
      if (err instanceof OnboardingError) {
        return NextResponse.json({ success: false, error: err.message }, { status: err.statusCode });
      }
      console.error("[onboarding/faculty POST]", err);
      return NextResponse.json(
        { success: false, error: "Failed to onboard Faculty account." },
        { status: 500 }
      );
    }
  }
);
