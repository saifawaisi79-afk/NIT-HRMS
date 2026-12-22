import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isHigherOrEqualRole, PORTAL_TYPES, portalToRole } from "@/lib/roles";
import type { DbRole, PortalType } from "@/lib/roles";
import {
  SESSION_COOKIE_NAME,
  SETUP_PORTAL_COOKIE,
  LEGACY_PORTAL_COOKIE,
  SESSION_TTL_SECONDS,
  verifySessionJwt,
  signSessionJwt,
  type SessionJwtPayload,
} from "@/lib/session";
import { sanitizeAuditMetadata } from "@/lib/security";

export interface AuthScope {
  departmentId: string | null;
  departmentCode: string | null;
  departmentName: string | null;
  hodProfileId: string | null;
  facultyProfileId: string | null;
  facultyEmpId: string | null;
  assignedSectionIds: string[];
  studentProfileId: string | null;
  studentUsn: string | null;
  studentSectionId: string | null;
  studentSemester: number | null;
}

export interface AuthContext {
  user: {
    id: string;
    loginId: string;
    email: string;
    name: string;
    phone: string | null;
    role: DbRole;
    roles: DbRole[];
    activeRole: DbRole;
    status: string;
    mustChangePassword: boolean;
    tokenVersion: number;
    departmentId: string | null;
    avatarUrl: string | null;
    officeRoom: string | null;
    bio: string | null;
    lastLoginAt: Date | null;
  };
  sessionId: string;
  scope: AuthScope;
  ipAddress: string;
}

export function extractClientIp(req: NextRequest | Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "127.0.0.1";
}

export function verifyCsrfOrigin(req: NextRequest): boolean {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }
  const origin = req.headers.get("origin");
  if (!origin) {
    // Non-browser API clients (curl/test suites) without Origin header rely on cookie auth + sameSite
    return true;
  }
  try {
    const originHost = new URL(origin).host;
    const reqHost = (req.headers.get("x-forwarded-host") || req.headers.get("host") || "")
      .split(",")[0]
      .trim();
    return originHost === reqHost;
  } catch {
    return false;
  }
}

export async function getEffectiveSystemSettings() {
  const existing = await prisma.systemSettings.findUnique({ where: { key: "default" } });
  if (existing) return existing;
  try {
    return await prisma.systemSettings.create({ data: { key: "default", requireAuth: false } });
  } catch {
    const retry = await prisma.systemSettings.findUnique({ where: { key: "default" } });
    if (retry) return retry;
    throw new Error("Could not initialize SystemSettings in MongoDB.");
  }
}

export async function resolveSetupPortalSession(
  portal: PortalType,
  ipAddress = "127.0.0.1"
): Promise<AuthContext> {
  const targetRole = portalToRole(portal);

  if (targetRole === "HOD") {
    const dbHod = await prisma.user.findFirst({
      where: { role: "HOD", status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
      include: { hodProfile: { include: { department: true } } },
    });
    if (dbHod) {
      const hodDept = dbHod.hodProfile?.department || null;
      const departmentId = hodDept?.id || dbHod.departmentId || null;
      return {
        user: {
          id: dbHod.id,
          loginId: dbHod.loginId,
          email: dbHod.email,
          name: dbHod.name,
          phone: dbHod.phone,
          role: "HOD",
          roles: ["HOD"],
          activeRole: "HOD",
          status: dbHod.status,
          mustChangePassword: false,
          tokenVersion: dbHod.tokenVersion,
          departmentId,
          avatarUrl: dbHod.avatarUrl,
          officeRoom: dbHod.officeRoom || dbHod.hodProfile?.officeRoom || null,
          bio: dbHod.bio,
          lastLoginAt: dbHod.lastLoginAt,
        },
        sessionId: "setup-session",
        scope: {
          departmentId,
          departmentCode: hodDept?.code || null,
          departmentName: hodDept?.name || null,
          hodProfileId: dbHod.hodProfile?.id || null,
          facultyProfileId: null,
          facultyEmpId: null,
          assignedSectionIds: [],
          studentProfileId: null,
          studentUsn: null,
          studentSectionId: null,
          studentSemester: null,
        },
        ipAddress,
      };
    }
  } else if (targetRole === "FACULTY") {
    const dbFacRows = await prisma.user.findMany({
      where: { role: "FACULTY", status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
      take: 25,
      include: {
        facultyProfile: {
          include: {
            departmentRel: true,
            sectionAssignments: { select: { sectionId: true } },
          },
        },
      },
    });
    const dbFac =
      dbFacRows.find((r) => (r.facultyProfile?.sectionAssignments?.length || 0) > 0) ||
      dbFacRows[0] ||
      null;
    if (dbFac) {
      const fp = dbFac.facultyProfile || null;
      const departmentId = fp?.departmentId || dbFac.departmentId || null;
      return {
        user: {
          id: dbFac.id,
          loginId: dbFac.loginId,
          email: dbFac.email,
          name: dbFac.name,
          phone: dbFac.phone,
          role: "FACULTY",
          roles: ["FACULTY"],
          activeRole: "FACULTY",
          status: dbFac.status,
          mustChangePassword: false,
          tokenVersion: dbFac.tokenVersion,
          departmentId,
          avatarUrl: dbFac.avatarUrl,
          officeRoom: dbFac.officeRoom || fp?.officeRoom || null,
          bio: dbFac.bio || fp?.bio || null,
          lastLoginAt: dbFac.lastLoginAt,
        },
        sessionId: "setup-session",
        scope: {
          departmentId,
          departmentCode: fp?.departmentRel?.code || null,
          departmentName: fp?.departmentRel?.name || null,
          hodProfileId: null,
          facultyProfileId: fp?.id || null,
          facultyEmpId: fp?.employeeId || null,
          assignedSectionIds: fp?.sectionAssignments.map((a) => a.sectionId) || [],
          studentProfileId: null,
          studentUsn: null,
          studentSectionId: null,
          studentSemester: null,
        },
        ipAddress,
      };
    }
  } else if (targetRole === "STUDENT") {
    const dbStu = await prisma.user.findFirst({
      where: { role: "STUDENT", status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
      include: { studentProfile: { include: { departmentRel: true } } },
    });
    if (dbStu) {
      const sp = dbStu.studentProfile || null;
      const departmentId = sp?.departmentId || dbStu.departmentId || null;
      return {
        user: {
          id: dbStu.id,
          loginId: dbStu.loginId,
          email: dbStu.email,
          name: dbStu.name,
          phone: dbStu.phone,
          role: "STUDENT",
          roles: ["STUDENT"],
          activeRole: "STUDENT",
          status: dbStu.status,
          mustChangePassword: false,
          tokenVersion: dbStu.tokenVersion,
          departmentId,
          avatarUrl: dbStu.avatarUrl,
          officeRoom: dbStu.officeRoom,
          bio: dbStu.bio,
          lastLoginAt: dbStu.lastLoginAt,
        },
        sessionId: "setup-session",
        scope: {
          departmentId,
          departmentCode: sp?.departmentRel?.code || null,
          departmentName: sp?.departmentRel?.name || null,
          hodProfileId: null,
          facultyProfileId: null,
          facultyEmpId: null,
          assignedSectionIds: [],
          studentProfileId: sp?.id || null,
          studentUsn: sp?.usn || null,
          studentSectionId: sp?.sectionId || null,
          studentSemester: sp?.semester || null,
        },
        ipAddress,
      };
    }
  } else {
    const dbUser = await prisma.user.findFirst({
      where: { role: targetRole, status: "ACTIVE" },
      orderBy: { createdAt: "asc" },
    });
    if (dbUser) {
      return {
        user: {
          id: dbUser.id,
          loginId: dbUser.loginId,
          email: dbUser.email,
          name: dbUser.name,
          phone: dbUser.phone,
          role: targetRole,
          roles: [targetRole],
          activeRole: targetRole,
          status: dbUser.status,
          mustChangePassword: false,
          tokenVersion: dbUser.tokenVersion,
          departmentId: dbUser.departmentId,
          avatarUrl: dbUser.avatarUrl,
          officeRoom: dbUser.officeRoom,
          bio: dbUser.bio,
          lastLoginAt: dbUser.lastLoginAt,
        },
        sessionId: "setup-session",
        scope: {
          departmentId: dbUser.departmentId || null,
          departmentCode: null,
          departmentName: null,
          hodProfileId: null,
          facultyProfileId: null,
          facultyEmpId: null,
          assignedSectionIds: [],
          studentProfileId: null,
          studentUsn: null,
          studentSectionId: null,
          studentSemester: null,
        },
        ipAddress,
      };
    }
  }

  const fallbackMeta: Record<DbRole, { loginId: string; name: string; email: string }> = {
    ADMIN: {
      loginId: "SETUP-ADMIN",
      name: "Institution Administrator",
      email: "admin@institution.edu",
    },
    HOD: {
      loginId: "SETUP-HOD",
      name: "Department HOD (Setup Mode)",
      email: "hod@institution.edu",
    },
    FACULTY: {
      loginId: "SETUP-FACULTY",
      name: "Faculty Member (Setup Mode)",
      email: "faculty@institution.edu",
    },
    STUDENT: {
      loginId: "SETUP-STUDENT",
      name: "Student (Setup Mode)",
      email: "student@institution.edu",
    },
    IT: {
      loginId: "SETUP-IT",
      name: "IT Infrastructure Operator",
      email: "it@institution.edu",
    },
  };

  const meta = fallbackMeta[targetRole];
  return {
    user: {
      id: `setup-${targetRole.toLowerCase()}`,
      loginId: meta.loginId,
      email: meta.email,
      name: meta.name,
      phone: null,
      role: targetRole,
      roles: [targetRole],
      activeRole: targetRole,
      status: "ACTIVE",
      mustChangePassword: false,
      tokenVersion: 0,
      departmentId: null,
      avatarUrl: null,
      officeRoom: null,
      bio: null,
      lastLoginAt: null,
    },
    sessionId: "setup-session",
    scope: {
      departmentId: null,
      departmentCode: null,
      departmentName: null,
      hodProfileId: null,
      facultyProfileId: null,
      facultyEmpId: null,
      assignedSectionIds: [],
      studentProfileId: null,
      studentUsn: null,
      studentSectionId: null,
      studentSemester: null,
    },
    ipAddress,
  };
}

export async function getAuthenticatedSession(
  req?: NextRequest
): Promise<AuthContext | null> {
  const ipAddress = req ? extractClientIp(req) : "127.0.0.1";
  const rawToken = req
    ? req.cookies.get(SESSION_COOKIE_NAME)?.value
    : cookies().get(SESSION_COOKIE_NAME)?.value;

  if (rawToken) {
    const payload = await verifySessionJwt(rawToken);
    if (payload) {
      const session = await prisma.session.findUnique({
        where: { tokenId: payload.tid },
        include: {
          user: {
            include: {
              hodProfile: { include: { department: true } },
              facultyProfile: {
                include: {
                  departmentRel: true,
                  sectionAssignments: { select: { sectionId: true } },
                },
              },
              studentProfile: {
                include: {
                  departmentRel: true,
                },
              },
            },
          },
        },
      });

      if (session && !session.revokedAt && session.expiresAt > new Date()) {
        const u = session.user;
        if (u && u.status === "ACTIVE" && u.tokenVersion === payload.tv) {
          const primaryRole = u.role as DbRole;
          const userRoles = (u.roles?.length ? u.roles : [primaryRole]) as DbRole[];
          const activeRole = userRoles.includes(payload.activeRole)
            ? payload.activeRole
            : primaryRole;

          const hodDept = u.hodProfile?.department || null;
          const facProfile = u.facultyProfile || null;
          const stuProfile = u.studentProfile || null;

          const departmentId =
            hodDept?.id || facProfile?.departmentId || stuProfile?.departmentId || u.departmentId || null;
          const departmentCode =
            hodDept?.code || facProfile?.departmentRel?.code || stuProfile?.departmentRel?.code || null;
          const departmentName =
            hodDept?.name || facProfile?.departmentRel?.name || stuProfile?.departmentRel?.name || null;

          return {
            user: {
              id: u.id,
              loginId: u.loginId,
              email: u.email,
              name: u.name,
              phone: u.phone,
              role: primaryRole,
              roles: userRoles,
              activeRole,
              status: u.status,
              mustChangePassword: u.mustChangePassword,
              tokenVersion: u.tokenVersion,
              departmentId,
              avatarUrl: u.avatarUrl,
              officeRoom: u.officeRoom || facProfile?.officeRoom || u.hodProfile?.officeRoom || null,
              bio: u.bio || facProfile?.bio || null,
              lastLoginAt: u.lastLoginAt,
            },
            sessionId: session.id,
            scope: {
              departmentId,
              departmentCode,
              departmentName,
              hodProfileId: u.hodProfile?.id || null,
              facultyProfileId: facProfile?.id || null,
              facultyEmpId: facProfile?.employeeId || null,
              assignedSectionIds: facProfile?.sectionAssignments.map((a) => a.sectionId) || [],
              studentProfileId: stuProfile?.id || null,
              studentUsn: stuProfile?.usn || null,
              studentSectionId: stuProfile?.sectionId || null,
              studentSemester: stuProfile?.semester || null,
            },
            ipAddress,
          };
        }
      }
    }
  }

  // Only honor Direct Entry setup portal cookie when SystemSettings.requireAuth is explicitly false
  const setupPortalCookie = req
    ? req.cookies.get(SETUP_PORTAL_COOKIE)?.value
    : cookies().get(SETUP_PORTAL_COOKIE)?.value;

  if (setupPortalCookie && PORTAL_TYPES.includes(setupPortalCookie as PortalType)) {
    const settings = await getEffectiveSystemSettings();
    if (!settings.requireAuth) {
      return resolveSetupPortalSession(setupPortalCookie as PortalType, ipAddress);
    }
  }

  return null;
}

export async function writeAuditLog(params: {
  actorUserId?: string | null;
  actorLoginId?: string | null;
  actorName?: string | null;
  actorRole?: string | null;
  targetUserId?: string | null;
  targetLoginId?: string | null;
  action: string;
  module: string;
  summary: string;
  metadata?: unknown;
  ipAddress?: string | null;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        actorUserId: params.actorUserId ?? null,
        actorLoginId: params.actorLoginId ?? null,
        actorName: params.actorName ?? null,
        actorRole: params.actorRole ?? null,
        targetUserId: params.targetUserId ?? null,
        targetLoginId: params.targetLoginId ?? null,
        action: params.action,
        module: params.module,
        summary: params.summary,
        metadata: sanitizeAuditMetadata(params.metadata),
        ipAddress: params.ipAddress ?? null,
      },
    });
  } catch (err) {
    console.error("[auditLog] Failed to write audit entry:", err);
  }
}

export function attachSessionCookie(res: NextResponse, jwtToken: string) {
  res.cookies.set(SESSION_COOKIE_NAME, jwtToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  res.cookies.set(SETUP_PORTAL_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  // Clean up legacy insecure cookie if present
  res.cookies.set(LEGACY_PORTAL_COOKIE, "", {
    path: "/",
    maxAge: 0,
  });
}

export function attachSetupPortalCookie(res: NextResponse, portal: PortalType) {
  res.cookies.set(SETUP_PORTAL_COOKIE, portal, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  res.cookies.set(LEGACY_PORTAL_COOKIE, "", {
    path: "/",
    maxAge: 0,
  });
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  res.cookies.set(SETUP_PORTAL_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  res.cookies.set(LEGACY_PORTAL_COOKIE, "", {
    path: "/",
    maxAge: 0,
  });
}

export interface AuthGuardOptions {
  roles?: DbRole[];
  allowMustChangePassword?: boolean;
}

export function withAuth(
  optionsOrHandler:
    | AuthGuardOptions
    | ((req: NextRequest, auth: AuthContext) => Promise<NextResponse>),
  maybeHandler?: (req: NextRequest, auth: AuthContext) => Promise<NextResponse>
): (req: NextRequest) => Promise<NextResponse> {
  const options: AuthGuardOptions =
    typeof optionsOrHandler === "function" ? {} : optionsOrHandler;
  const handler =
    typeof optionsOrHandler === "function" ? optionsOrHandler : maybeHandler!;

  return async (req: NextRequest) => {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json(
        { success: false, error: "Invalid request origin.", code: 403 },
        { status: 403 }
      );
    }

    const auth = await getAuthenticatedSession(req);
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Authentication required.", code: 401 },
        { status: 401 }
      );
    }

    if (auth.user.mustChangePassword && !options.allowMustChangePassword) {
      return NextResponse.json(
        {
          success: false,
          error: "Password change required before accessing workspace endpoints.",
          code: "PASSWORD_CHANGE_REQUIRED",
        },
        { status: 403 }
      );
    }

    if (options.roles && options.roles.length > 0) {
      const permitted = options.roles.includes(auth.user.activeRole);
      if (!permitted) {
        await writeAuditLog({
          actorUserId: auth.user.id,
          actorLoginId: auth.user.loginId,
          actorName: auth.user.name,
          actorRole: auth.user.activeRole,
          action: "PERMISSION_DENIED",
          module: req.nextUrl.pathname,
          summary: `Denied ${auth.user.activeRole} access to ${req.method} ${req.nextUrl.pathname}`,
          ipAddress: auth.ipAddress,
        });
        return NextResponse.json(
          {
            success: false,
            error: "You do not have permission to perform this action.",
            code: 403,
          },
          { status: 403 }
        );
      }
    }

    return handler(req, auth);
  };
}

export async function createSessionAndJwt(params: {
  user: {
    id: string;
    loginId: string;
    role: DbRole;
    roles: DbRole[];
    tokenVersion: number;
    mustChangePassword: boolean;
  };
  activeRole?: DbRole;
  userAgent?: string | null;
  ipAddress?: string | null;
}): Promise<{ tokenId: string; jwt: string }> {
  const cryptoMod = await import("crypto");
  const tokenId = cryptoMod.randomBytes(24).toString("hex");
  const activeRole = params.activeRole || params.user.role;
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

  await prisma.session.create({
    data: {
      userId: params.user.id,
      tokenId,
      tokenVersion: params.user.tokenVersion,
      userAgent: params.userAgent || null,
      ipAddress: params.ipAddress || null,
      expiresAt,
    },
  });

  const payload: SessionJwtPayload = {
    sub: params.user.id,
    loginId: params.user.loginId,
    role: params.user.role,
    roles: params.user.roles.length ? params.user.roles : [params.user.role],
    activeRole,
    tv: params.user.tokenVersion,
    mcp: params.user.mustChangePassword,
    tid: tokenId,
  };

  const jwt = await signSessionJwt(payload);
  return { tokenId, jwt };
}

export { isHigherOrEqualRole };
