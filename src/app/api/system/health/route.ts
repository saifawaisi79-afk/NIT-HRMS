import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/auth-server";

export const GET = withAuth(
  { roles: ["ADMIN", "IT"] },
  async (_req: NextRequest) => {
    const start = Date.now();
    await prisma.$runCommandRaw({ ping: 1 });
    const dbLatencyMs = Date.now() - start;

    const now = new Date();
    const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      activeUsers,
      inactiveUsers,
      lockedUsers,
      activeSessions,
      failedLogins24h,
      permissionDenials24h,
      departmentCount,
      sectionCount,
      studentCount,
      facultyCount,
      hodCount,
      recentAudit,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: "ACTIVE" } }),
      prisma.user.count({ where: { status: "INACTIVE" } }),
      prisma.user.count({ where: { lockedUntil: { gt: now } } }),
      prisma.session.count({ where: { revokedAt: null, expiresAt: { gt: now } } }),
      prisma.auditLog.count({ where: { action: "LOGIN_FAILED", createdAt: { gte: last24h } } }),
      prisma.auditLog.count({ where: { action: "PERMISSION_DENIED", createdAt: { gte: last24h } } }),
      prisma.department.count(),
      prisma.section.count(),
      prisma.student.count(),
      prisma.faculty.count(),
      prisma.hODProfile.count(),
      prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        dbStatus: "Operational",
        dbLatencyMs,
        users: {
          total: totalUsers,
          active: activeUsers,
          inactive: inactiveUsers,
          locked: lockedUsers,
          hods: hodCount,
          faculty: facultyCount,
          students: studentCount,
        },
        sessions: {
          active: activeSessions,
        },
        security24h: {
          failedLogins: failedLogins24h,
          permissionDenials: permissionDenials24h,
        },
        masters: {
          departments: departmentCount,
          sections: sectionCount,
        },
        recentAudit,
      },
    });
  }
);
