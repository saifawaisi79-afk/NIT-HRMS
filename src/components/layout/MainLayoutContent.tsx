"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import GlobalSearchModal from "@/components/common/GlobalSearchModal";
import ToastContainer from "@/components/common/ToastContainer";
import { useDepartment } from "@/context/DepartmentContext";

export default function MainLayoutContent({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { activePortal } = useDepartment();
  const isLoginPage = pathname === "/login";
  const isLandingNoPortal = !activePortal && pathname === "/";

  if (isLoginPage || isLandingNoPortal) {
    return (
      <main className="min-h-screen bg-page text-neutral-900">
        {children}
        <ToastContainer />
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-page text-neutral-900 w-full">
      {/* Skip to Content Accessible Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3 focus:py-1.5 focus:bg-brand-600 focus:text-white focus:rounded-[6px] focus:shadow-popover text-xs font-semibold focus:outline-none"
      >
        Skip to main content
      </a>

      {/* Sticky Topbar */}
      <Topbar onOpenMobileMenu={() => setMobileOpen(true)} />

      {/* Sidebar (fixed, left side, desktop only) */}
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* Main content — offset right of sidebar on lg+, padded top for topbar */}
      <main id="main-content" tabIndex={-1} className="lg:pl-64 min-h-screen focus:outline-none">
        <div className="p-4 sm:p-6 lg:p-8 max-w-[1440px] mx-auto overflow-x-hidden">
          {children}
        </div>
      </main>

      <GlobalSearchModal />
      <ToastContainer />
    </div>
  );
}
