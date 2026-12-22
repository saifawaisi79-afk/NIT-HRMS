import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/auth-server";

export const GET = withAuth(
  { roles: ["ADMIN", "IT", "HOD"] },
  async (req: NextRequest, auth) => {
    const url = req.nextUrl;
    const q = (url.searchParams.get("q") || "").trim();
    const action = (url.searchParams.get("action") || "").trim();
    const role = (url.searchParams.get("role") || "").trim();
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(100, Math.max(10, parseInt(url.searchParams.get("limit") || "25", 10) || 25));

    const where: Record<string, unknown> = {};

    if (action && action !== "All") {
      where.action = action;
    }
    if (role && role !== "All") {
      where.actorRole = role;
    }
    if (q) {
      where.OR = [
        { summary: { contains: q, mode: "insensitive" } },
        { actorLoginId: { contains: q, mode: "insensitive" } },
        { actorName: { contains: q, mode: "insensitive" } },
        { targetLoginId: { contains: q, mode: "insensitive" } },
        { module: { contains: q, mode: "insensitive" } },
      ];
    }

    // HOD sees only audit logs involving themselves or actors/targets inside their department
    if (auth.user.activeRole === "HOD") {
      const deptUsers = await prisma.user.findMany({
        where: { departmentId: auth.scope.departmentId || "__none__" },
        select: { id: true },
      });
      const deptUserIds = deptUsers.map((u) => u.id);
      if (!deptUserIds.includes(auth.user.id)) deptUserIds.push(auth.user.id);

      where.AND = [
        {
          OR: [
            { actorUserId: { in: deptUserIds } },
            { targetUserId: { in: deptUserIds } },
          ],
        },
      ];
    }

    const [total, logs] = await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  }
);
