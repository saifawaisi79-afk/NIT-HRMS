import React from "react";
import { cookies } from "next/headers";
import localFont from "next/font/local";
import "./globals.css";
import { DepartmentProvider, PortalType } from "@/context/DepartmentContext";
import MainLayoutContent from "@/components/layout/MainLayoutContent";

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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = cookies();
  const initialPortal = (cookieStore.get("csex_active_portal")?.value as PortalType) || null;

  return (
    <html lang="en" className={`h-full ${geistSans.variable} ${geistMono.variable}`}>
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
