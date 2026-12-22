import React from "react";
import localFont from "next/font/local";
import "./globals.css";
import { DepartmentProvider } from "@/context/DepartmentContext";
import MainLayoutContent from "@/components/layout/MainLayoutContent";
import { getAuthenticatedSession, getEffectiveSystemSettings } from "@/lib/auth-server";
import { roleToPortal } from "@/lib/roles";

export const dynamic = "force-dynamic";

const geistSans = localFont({
  src: [
    {
      path: "../../node_modules/geist/dist/fonts/geist-sans/Geist-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../node_modules/geist/dist/fonts/geist-sans/Geist-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../node_modules/geist/dist/fonts/geist-sans/Geist-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-geist-sans",
  display: "swap",
});

const geistMono = localFont({
  src: [
    {
      path: "../../node_modules/geist/dist/fonts/geist-mono/GeistMono-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../node_modules/geist/dist/fonts/geist-mono/GeistMono-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../node_modules/geist/dist/fonts/geist-mono/GeistMono-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-geist-mono",
  display: "swap",
});

const newsreader = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource/newsreader/files/newsreader-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource/newsreader/files/newsreader-latin-400-italic.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "../../node_modules/@fontsource/newsreader/files/newsreader-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource/newsreader/files/newsreader-latin-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-newsreader",
  display: "swap",
});

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('csex-theme');if(t==='dark'){document.documentElement.classList.add('dark');}else if(t==='light'){document.documentElement.classList.remove('dark');}}catch(e){}})();`;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [auth, settings] = await Promise.all([
    getAuthenticatedSession().catch(() => null),
    getEffectiveSystemSettings().catch(() => null),
  ]);

  const initialSession = auth
    ? {
        user: {
          id: auth.user.id,
          loginId: auth.user.loginId,
          name: auth.user.name,
          email: auth.user.email,
          phone: auth.user.phone || "",
          role: auth.user.role,
          roles: auth.user.roles,
          activeRole: auth.user.activeRole,
          portal: roleToPortal(auth.user.activeRole),
          mustChangePassword: auth.user.mustChangePassword,
          avatarUrl: auth.user.avatarUrl || "",
          officeRoom: auth.user.officeRoom || "",
          bio: auth.user.bio || "",
        },
        scope: auth.scope,
        isSetupSession: auth.sessionId === "setup-session",
      }
    : null;

  const initialRequireAuth = Boolean(settings?.requireAuth);

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`h-full ${geistSans.variable} ${geistMono.variable} ${newsreader.variable}`}
    >
      <head>
        <title>CSE Nexus | Institutional Academic &amp; HRMS Portal</title>
        <meta
          name="description"
          content="Role-isolated institutional HRMS and academic portal with Student, Faculty, HOD, Administration, and IT workspaces."
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="h-full font-sans antialiased text-neutral-900 bg-page">
        <DepartmentProvider initialSession={initialSession} initialRequireAuth={initialRequireAuth}>
          <MainLayoutContent>{children}</MainLayoutContent>
        </DepartmentProvider>
      </body>
    </html>
  );
}
