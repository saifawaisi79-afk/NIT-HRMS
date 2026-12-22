import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAnyRole } from "@/lib/api-auth";
import { MESSAGING_ALLOWED_RECIPIENTS, MessagingRole } from "@/lib/messaging-permissions";
import { portalToRole, roleDisplayLabel, roleToPortal } from "@/lib/roles";

export const GET = requireAnyRole(async (req: NextRequest, role, auth) => {
  try {
    const q = (req.nextUrl.searchParams.get("q") || "").trim();
    const senderRole = role as MessagingRole;
    const permittedPortals = MESSAGING_ALLOWED_RECIPIENTS[senderRole] || [];
    const permittedDbRoles = permittedPortals.map((p) => portalToRole(p));

    if (permittedDbRoles.length === 0) {
      return NextResponse.json({ success: true, data: [] });
    }

    const where: Record<string, unknown> = {
      id: { not: auth.user.id },
      status: "ACTIVE",
      role: { in: permittedDbRoles },
    };

    if (q) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { loginId: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      take: 25,
      orderBy: { name: "asc" },
      select: {
        id: true,
        loginId: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        hodProfile: { select: { designation: true, department: { select: { code: true } } } },
        facultyProfile: { select: { designation: true, departmentRel: { select: { code: true } } } },
        studentProfile: { select: { semester: true, section: true, departmentRel: { select: { code: true } } } },
      },
    });

    const contacts = users.map((u) => {
      const portalName = roleToPortal(u.role);
      let designation = roleDisplayLabel(u.role as "ADMIN" | "HOD" | "FACULTY" | "STUDENT" | "IT");
      if (u.hodProfile) {
        designation = `${u.hodProfile.designation} · ${u.hodProfile.department.code}`;
      } else if (u.facultyProfile) {
        designation = `${u.facultyProfile.designation} · ${u.facultyProfile.departmentRel.code}`;
      } else if (u.studentProfile) {
        designation = `${u.studentProfile.departmentRel.code} Sem ${u.studentProfile.semester} (${u.studentProfile.section})`;
      }

      return {
        userId: u.id,
        role: portalName,
        displayName: u.name,
        designation,
        avatarUrl: u.avatarUrl || undefined,
        email: u.email,
        identifier: u.loginId,
      };
    });

    return NextResponse.json({ success: true, data: contacts });
  } catch (error) {
    console.error("[users search GET]", error);
    return NextResponse.json({ success: false, error: "Search failed." }, { status: 500 });
  }
});
