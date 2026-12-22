import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/auth-server";
import { createHodAccount, OnboardingError } from "@/lib/onboarding-service";

export const GET = withAuth(
  { roles: ["ADMIN"] },
  async () => {
    const hods = await prisma.user.findMany({
      where: { role: "HOD" },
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
        hodProfile: {
          select: {
            id: true,
            employeeCode: true,
            designation: true,
            joiningDate: true,
            officeRoom: true,
            department: {
              select: { id: true, code: true, name: true },
            },
          },
        },
      },
    });
    return NextResponse.json({ success: true, data: hods });
  }
);

export const POST = withAuth(
  { roles: ["ADMIN", "HOD", "FACULTY", "STUDENT", "IT"] },
  async (req: NextRequest, auth) => {
    try {
      const body = await req.json().catch(() => null);
      const result = await createHodAccount(auth, body, req.nextUrl.origin);
      return NextResponse.json({ success: true, data: result }, { status: 201 });
    } catch (err) {
      if (err instanceof OnboardingError) {
        return NextResponse.json({ success: false, error: err.message }, { status: err.statusCode });
      }
      console.error("[onboarding/hods POST]", err);
      return NextResponse.json(
        { success: false, error: "Failed to onboard HOD account." },
        { status: 500 }
      );
    }
  }
);
