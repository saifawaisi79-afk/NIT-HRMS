import React from "react";
import { cookies } from "next/headers";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { DepartmentProvider, PortalType } from "@/context/DepartmentContext";
import MainLayoutContent from "@/components/layout/MainLayoutContent";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = cookies();
  const initialPortal = (cookieStore.get("csex_active_portal")?.value as PortalType) || null;

  return (
    <html lang="en" className={`h-full ${plusJakartaSans.variable} ${jetBrainsMono.variable}`}>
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
