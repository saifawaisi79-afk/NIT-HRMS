import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/schemas";
import { verifyPassword } from "@/lib/security";
import {
  attachSessionCookie,
  createSessionAndJwt,
  extractClientIp,
  verifyCsrfOrigin,
  writeAuditLog,
} from "@/lib/auth-server";
import { portalToRole, roleToPortal, type DbRole } from "@/lib/roles";

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json(
      { success: false, error: "Invalid request origin." },
      { status: 403 }
    );
  }

  const ipAddress = extractClientIp(req);
  const userAgent = req.headers.get("user-agent") || null;

  try {
    const rawBody = await req.json().catch(() => null);
    const parsed = loginSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Invalid credentials format.",
        },
        { status: 400 }
      );
    }

    const { identifier, password, portal } = parsed.data;
    const lowerEmail = identifier.toLowerCase();
    const upperLoginId = identifier.toUpperCase();

    if (
      process.env.NODE_ENV === "production" &&
      (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 32)
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "AUTH_SECRET (32+ chars) is not configured on this deployment yet. Configure it in environment variables or use Setup Mode Direct Entry.",
        },
        { status: 503 }
      );
    }

    const settings =
      (await prisma.systemSettings.findUnique({ where: { key: "default" } })) || {
        maxLoginAttempts: 5,
        lockoutMinutes: 15,
      };

    // IP-wide brute-force sliding window check (last 15 minutes)
    const windowStart = new Date(Date.now() - 15 * 60_000);
    const recentIpFailures = await prisma.loginAttempt.count({
      where: {
        ipAddress,
        success: false,
        createdAt: { gte: windowStart },
      },
    });

    if (recentIpFailures >= 30) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many failed sign-in attempts from this network. Try again later.",
        },
        { status: 429 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ loginId: upperLoginId }, { email: lowerEmail }],
      },
    });

    // Generic error message so loginId / email existence or lock state cannot be enumerated
    const genericFailure = () =>
      NextResponse.json(
        {
          success: false,
          error:
            "Invalid login credentials or access temporarily locked. Contact your administrator if you need help.",
        },
        { status: 401 }
      );

    if (!user) {
      await prisma.loginAttempt.create({
        data: {
          identifier: upperLoginId,
          ipAddress,
          success: false,
          reason: "UNKNOWN_IDENTIFIER",
        },
      });
      await writeAuditLog({
        actorLoginId: upperLoginId,
        action: "LOGIN_FAILED",
        module: "Auth",
        summary: `Failed sign-in attempt for unrecognized identifier ${upperLoginId}`,
        ipAddress,
      });
      return genericFailure();
    }

    const now = new Date();
    if (user.lockedUntil && user.lockedUntil > now) {
      await prisma.loginAttempt.create({
        data: {
          identifier: user.loginId,
          ipAddress,
          success: false,
          reason: "ACCOUNT_LOCKED",
        },
      });
      await writeAuditLog({
        actorUserId: user.id,
        actorLoginId: user.loginId,
        actorName: user.name,
        actorRole: user.role,
        action: "LOGIN_FAILED",
        module: "Auth",
        summary: `Sign-in blocked for locked account ${user.loginId}`,
        ipAddress,
      });
      return genericFailure();
    }

    const passwordValid = await verifyPassword(password, user.passwordHash);
    if (!passwordValid || user.status !== "ACTIVE") {
      const nextAttempts = user.failedLoginAttempts + 1;
      const shouldLock = nextAttempts >= settings.maxLoginAttempts;
      const lockedUntil = shouldLock
        ? new Date(Date.now() + settings.lockoutMinutes * 60_000)
        : null;

      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: shouldLock ? 0 : nextAttempts,
          lockedUntil,
        },
      });

      await prisma.loginAttempt.create({
        data: {
          identifier: user.loginId,
          ipAddress,
          success: false,
          reason: user.status !== "ACTIVE" ? "INACTIVE_ACCOUNT" : "BAD_PASSWORD",
        },
      });

      await writeAuditLog({
        actorUserId: user.id,
        actorLoginId: user.loginId,
        actorName: user.name,
        actorRole: user.role,
        action: "LOGIN_FAILED",
        module: "Auth",
        summary: shouldLock
          ? `Account ${user.loginId} temporarily locked after ${settings.maxLoginAttempts} failed attempts`
          : `Failed sign-in attempt for ${user.loginId}`,
        ipAddress,
      });

      return genericFailure();
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: now,
      },
    });

    await prisma.loginAttempt.create({
      data: {
        identifier: user.loginId,
        ipAddress,
        success: true,
        reason: null,
      },
    });

    const roles = (user.roles?.length ? user.roles : [user.role]) as DbRole[];
    const primaryRole = user.role as DbRole;
    let activeRole: DbRole = primaryRole;

    if (portal) {
      const expectedRole = portalToRole(portal);
      if (!roles.includes(expectedRole)) {
        await writeAuditLog({
          actorUserId: user.id,
          actorLoginId: user.loginId,
          actorName: user.name,
          actorRole: primaryRole,
          action: "LOGIN_WRONG_PORTAL",
          module: "Auth",
          summary: `Blocked ${user.loginId} (${primaryRole}) sign-in attempt on ${portal} Portal card.`,
          ipAddress,
        });
        return NextResponse.json(
          {
            success: false,
            error: `This account is registered under the ${roleToPortal(primaryRole)} Portal, not ${portal} Portal.`,
          },
          { status: 403 }
        );
      }
      activeRole = expectedRole;
    }

    const { jwt } = await createSessionAndJwt({
      user: {
        id: user.id,
        loginId: user.loginId,
        role: primaryRole,
        roles,
        tokenVersion: user.tokenVersion,
        mustChangePassword: user.mustChangePassword,
      },
      activeRole,
      userAgent,
      ipAddress,
    });

    await writeAuditLog({
      actorUserId: user.id,
      actorLoginId: user.loginId,
      actorName: user.name,
      actorRole: activeRole,
      action: "LOGIN_SUCCESS",
      module: "Auth",
      summary: `User ${user.loginId} signed in (${activeRole})`,
      ipAddress,
    });

    const res = NextResponse.json({
      success: true,
      data: {
        id: user.id,
        loginId: user.loginId,
        name: user.name,
        email: user.email,
        role: primaryRole,
        roles,
        activeRole,
        mustChangePassword: user.mustChangePassword,
        redirectTo: user.mustChangePassword ? "/change-password" : "/",
      },
    });

    attachSessionCookie(res, jwt);
    return res;
  } catch (error) {
    console.error("[auth/login POST]", error);
    return NextResponse.json(
      { success: false, error: "Sign-in service error. Please try again." },
      { status: 500 }
    );
  }
}
