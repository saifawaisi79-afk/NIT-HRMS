/**
 * API Authorization Helper
 * Backed strictly by verified database sessions and server-signed HTTP-only JWT cookies.
 */

import { NextRequest, NextResponse } from "next/server";
import { PortalRole } from "@/lib/permissions";
import { DbRole, portalToRole, roleToPortal } from "@/lib/roles";
import { AuthContext, withAuth } from "@/lib/auth-server";

export const VALID_ROLES: PortalRole[] = [
  "Student",
  "Faculty",
  "HOD",
  "Administration",
  "IT",
];

export function deny(message = "Access denied. Insufficient permissions."): NextResponse {
  return NextResponse.json(
    { success: false, error: message, code: 403 },
    { status: 403 }
  );
}

export function unauthenticated(): NextResponse {
  return NextResponse.json(
    { success: false, error: "Authentication required.", code: 401 },
    { status: 401 }
  );
}

type RouteHandler = (
  req: NextRequest,
  role: PortalRole,
  auth: AuthContext
) => Promise<NextResponse>;

/**
 * Higher-order route wrapper enforcing verified session + role membership.
 */
export function requireRole(
  allowedRoles: PortalRole[],
  handler: RouteHandler
): (req: NextRequest) => Promise<NextResponse> {
  const dbRoles: DbRole[] = allowedRoles.map((r) => portalToRole(r));
  return withAuth({ roles: dbRoles }, async (req, auth) => {
    const portalRole = roleToPortal(auth.user.activeRole);
    return handler(req, portalRole, auth);
  });
}

export function requireAnyRole(
  handler: RouteHandler
): (req: NextRequest) => Promise<NextResponse> {
  return requireRole(VALID_ROLES, handler);
}
