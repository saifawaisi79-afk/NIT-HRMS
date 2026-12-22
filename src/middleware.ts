import { NextRequest, NextResponse } from "next/server";
import { verifySessionJwt, SESSION_COOKIE_NAME, SETUP_PORTAL_COOKIE } from "@/lib/session";
import { PORTAL_TYPES, roleToPortal, type PortalType } from "@/lib/roles";

const PUBLIC_PATHS = [
  "/",
  "/login",
  "/forgot-password",
  "/reset-password",
  "/unauthorized",
];

const PROTECTED_PATHS = [
  "/change-password",
  "/masters",
  "/onboarding",
  "/students",
  "/faculty",
  "/attendance",
  "/timetable",
  "/subjects",
  "/assignments",
  "/notes",
  "/exams",
  "/results",
  "/leaves",
  "/workload",
  "/mentoring",
  "/projects",
  "/notices",
  "/events",
  "/placements",
  "/fees",
  "/admissions",
  "/documents",
  "/reports",
  "/audit-logs",
  "/settings",
  "/messages",
  "/salary",
];

const ROUTE_ROLE_MAP: Record<string, string[]> = {
  "/masters/sections": ["Administration", "HOD"],
  "/masters": ["Administration"],
  "/onboarding/hods": ["Administration"],
  "/onboarding/faculty": ["HOD"],
  "/onboarding/students": ["Faculty"],
  "/students": ["HOD", "Administration", "IT"],
  "/faculty": ["Faculty", "HOD", "Administration", "IT"],
  "/fees": ["Student", "HOD", "Administration"],
  "/salary": ["Faculty", "HOD", "Administration", "IT"],
  "/admissions": ["Administration"],
  "/audit-logs": ["Administration", "IT"],
  "/reports": ["Faculty", "HOD", "Administration"],
  "/workload": ["Faculty", "HOD", "Administration"],
  "/attendance": ["Student", "Faculty", "HOD", "Administration"],
  "/timetable": ["Student", "Faculty", "HOD", "Administration"],
  "/subjects": ["Student", "Faculty", "HOD", "Administration"],
  "/assignments": ["Student", "Faculty", "HOD"],
  "/notes": ["Student", "Faculty", "HOD"],
  "/exams": ["Student", "Faculty", "HOD", "Administration"],
  "/results": ["Student", "HOD", "Administration"],
  "/leaves": ["Student", "Faculty", "HOD", "Administration"],
  "/mentoring": ["Student", "Faculty", "HOD"],
  "/projects": ["Student", "Faculty", "HOD", "Administration"],
  "/notices": ["Student", "Faculty", "HOD", "Administration"],
  "/events": ["Student", "Faculty", "HOD", "Administration"],
  "/placements": ["Student", "HOD", "Administration"],
  "/documents": ["Student", "HOD", "Administration"],
  "/settings": ["Student", "Faculty", "HOD", "Administration", "IT"],
  "/messages": ["Student", "Faculty", "HOD", "Administration", "IT"],
};

function applySecurityHeaders(res: NextResponse): NextResponse {
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  return res;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  // Gate dev-only showcase pages in production
  if (
    process.env.NODE_ENV === "production" &&
    (pathname.startsWith("/motion-playground") || pathname.startsWith("/design"))
  ) {
    return applySecurityHeaders(NextResponse.redirect(new URL("/", req.url)));
  }

  const rawToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = rawToken ? await verifySessionJwt(rawToken) : null;
  const setupPortalCookie = req.cookies.get(SETUP_PORTAL_COOKIE)?.value;
  const validSetupPortal =
    setupPortalCookie && PORTAL_TYPES.includes(setupPortalCookie as PortalType)
      ? (setupPortalCookie as PortalType)
      : null;

  const isProtected = PROTECTED_PATHS.some((p) => pathname.startsWith(p));

  if (!session && !validSetupPortal) {
    if (isProtected) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("next", pathname);
      return applySecurityHeaders(NextResponse.redirect(loginUrl));
    }
    return applySecurityHeaders(NextResponse.next());
  }

  // Note: If only csex_setup_portal cookie is present, Node SSR + API routes still verify
  // SystemSettings.requireAuth === false in MongoDB before trusting it.
  if (!session && validSetupPortal) {
    if (pathname === "/login") {
      return applySecurityHeaders(NextResponse.redirect(new URL("/", req.url)));
    }
    if (isProtected) {
      const matchedRoute = Object.keys(ROUTE_ROLE_MAP)
        .sort((a, b) => b.length - a.length)
        .find((route) => pathname.startsWith(route));
      if (matchedRoute && !ROUTE_ROLE_MAP[matchedRoute].includes(validSetupPortal)) {
        return applySecurityHeaders(NextResponse.redirect(new URL("/unauthorized", req.url)));
      }
    }
    return applySecurityHeaders(NextResponse.next());
  }

  if (!session) {
    return applySecurityHeaders(NextResponse.next());
  }

  // Force immediate password rotation before visiting any authenticated route
  if (session.mcp && pathname !== "/change-password") {
    return applySecurityHeaders(NextResponse.redirect(new URL("/change-password", req.url)));
  }

  if (!session.mcp && pathname === "/change-password") {
    return applySecurityHeaders(NextResponse.redirect(new URL("/", req.url)));
  }

  if (pathname === "/login") {
    return applySecurityHeaders(NextResponse.redirect(new URL("/", req.url)));
  }

  if (PUBLIC_PATHS.includes(pathname)) {
    return applySecurityHeaders(NextResponse.next());
  }

  if (isProtected) {
    const portalRole = roleToPortal(session.activeRole);
    const matchedRoute = Object.keys(ROUTE_ROLE_MAP)
      .sort((a, b) => b.length - a.length)
      .find((route) => pathname.startsWith(route));

    if (matchedRoute) {
      const allowedRoles = ROUTE_ROLE_MAP[matchedRoute];
      if (!allowedRoles.includes(portalRole)) {
        return applySecurityHeaders(NextResponse.redirect(new URL("/unauthorized", req.url)));
      }
    }
  }

  return applySecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
