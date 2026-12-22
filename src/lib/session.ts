import { SignJWT } from "jose/jwt/sign";
import { jwtVerify } from "jose/jwt/verify";
import type { DbRole } from "@/lib/roles";

export const SESSION_COOKIE_NAME = "csex_session";
export const SETUP_PORTAL_COOKIE = "csex_setup_portal";
export const LEGACY_PORTAL_COOKIE = "csex_active_portal";
export const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export interface SessionJwtPayload {
  sub: string;       // User.id
  loginId: string;   // e.g. NIT-ADMIN-001 or 1NT23CS042
  role: DbRole;      // Primary role
  roles: DbRole[];   // Assigned roles (supports single or multi-role)
  activeRole: DbRole;// Currently active role context
  tv: number;        // tokenVersion for instant global revocation
  mcp: boolean;      // mustChangePassword flag
  tid: string;       // Session.tokenId
}

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET environment variable must be configured with at least 32 characters.");
    }
    // Dev-only fallback key scoped to missing .env during static build analysis
    return new TextEncoder().encode("dev-only-incomplete-auth-secret-configure-env-now");
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionJwt(payload: SessionJwtPayload): Promise<string> {
  return new SignJWT({
    loginId: payload.loginId,
    role: payload.role,
    roles: payload.roles,
    activeRole: payload.activeRole,
    tv: payload.tv,
    mcp: payload.mcp,
    tid: payload.tid,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionJwt(token: string): Promise<SessionJwtPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
    });
    if (
      typeof payload.sub !== "string" ||
      typeof payload.loginId !== "string" ||
      typeof payload.role !== "string" ||
      typeof payload.activeRole !== "string" ||
      typeof payload.tv !== "number" ||
      typeof payload.tid !== "string"
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      loginId: payload.loginId,
      role: payload.role as DbRole,
      roles: Array.isArray(payload.roles)
        ? (payload.roles as DbRole[])
        : [payload.role as DbRole],
      activeRole: payload.activeRole as DbRole,
      tv: payload.tv,
      mcp: Boolean(payload.mcp),
      tid: payload.tid,
    };
  } catch {
    return null;
  }
}
