import React from "react";
import { cookies } from "next/headers";
import "./globals.css";
import { DepartmentProvider, PortalType } from "@/context/DepartmentContext";
import MainLayoutContent from "@/components/layout/MainLayoutContent";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = cookies();
  const initialPortal = (cookieStore.get("csex_active_portal")?.value as PortalType) || null;

  return (
    <html lang="en" className="h-full">
      <head>
        <title>CSE Nexus | Computer Science & Engineering Department Management System</title>
        <meta
          name="description"
          content="Digital management platform for an engineering college CSE department with Student, Faculty, HOD, and Administration portals."
        />
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body className="h-full font-sans antialiased text-neutral-900 bg-page">
        <DepartmentProvider initialPortal={initialPortal}>
          <MainLayoutContent>{children}</MainLayoutContent>
        </DepartmentProvider>
      </body>
    </html>
  );
}
