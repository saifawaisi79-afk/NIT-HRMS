import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isHigherOrEqualRole } from "@/lib/roles";
import type { DbRole } from "@/lib/roles";
import {
  SESSION_COOKIE_NAME,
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
    const reqHost = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
    return originHost === reqHost;
  } catch {
    return false;
  }
}

export async function getAuthenticatedSession(
  req?: NextRequest
): Promise<AuthContext | null> {
  const rawToken = req
    ? req.cookies.get(SESSION_COOKIE_NAME)?.value
    : cookies().get(SESSION_COOKIE_NAME)?.value;

  if (!rawToken) return null;

  const payload = await verifySessionJwt(rawToken);
  if (!payload) return null;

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

  if (!session || session.revokedAt || session.expiresAt <= new Date()) {
    return null;
  }

  const u = session.user;
  if (!u || u.status !== "ACTIVE" || u.tokenVersion !== payload.tv) {
    return null;
  }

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
    ipAddress: req ? extractClientIp(req) : "127.0.0.1",
  };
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
  // Clean up legacy insecure cookie if present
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
