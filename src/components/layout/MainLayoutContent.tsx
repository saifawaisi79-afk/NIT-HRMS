"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import GlobalSearchModal from "@/components/common/GlobalSearchModal";
import ToastContainer from "@/components/common/ToastContainer";
import { ShortcutHelpModal } from "@/components/ui/ShortcutHelpModal";
import { MotionProvider, PageTransition } from "@/components/ui/Motion";
import { useDepartment } from "@/context/DepartmentContext";

declare global {
  interface Window {
    __csexChordPending?: boolean;
  }
}

export default function MainLayoutContent({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [chordPending, setChordPending] = useState(false);

  const pathname = usePathname();
  const router = useRouter();
  const { activePortal, setIsSearchOpen } = useDepartment();
  const chordTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("csex-sidebar-collapsed");
      if (saved === "1") setSidebarCollapsed(true);
    } catch {}
  }, []);

  const toggleSidebarCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("csex-sidebar-collapsed", next ? "1" : "0");
      } catch {}
      return next;
    });
  };

  // Global keyboard shortcuts: Cmd/Ctrl+K, ?, and "g then <key>" navigation chords
  useEffect(() => {
    const portal = activePortal || "Student";

    const isEditable = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target.isContentEditable
      );
    };

    const onKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K always opens command palette
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen(true);
        return;
      }

      if (isEditable(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "?") {
        e.preventDefault();
        setShowShortcuts((v) => !v);
        return;
      }

      if (e.key === "Escape") {
        setShowShortcuts(false);
        setIsSearchOpen(false);
        return;
      }

      const key = e.key.toLowerCase();

      if (window.__csexChordPending) {
        window.__csexChordPending = false;
        setChordPending(false);
        if (chordTimerRef.current) clearTimeout(chordTimerRef.current);

        const routeMap: Record<string, string> = {
          d: "/",
          a: "/attendance",
          t: "/timetable",
          s: "/subjects",
          f: portal === "Faculty" ? "/salary" : "/fees",
          m: "/messages",
          r: portal === "Student" ? "/results" : "/reports",
        };
        if (routeMap[key]) {
          e.preventDefault();
          router.push(routeMap[key]);
        }
        return;
      }

      if (key === "g") {
        window.__csexChordPending = true;
        setChordPending(true);
        if (chordTimerRef.current) clearTimeout(chordTimerRef.current);
        chordTimerRef.current = setTimeout(() => {
          window.__csexChordPending = false;
          setChordPending(false);
        }, 900);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (chordTimerRef.current) clearTimeout(chordTimerRef.current);
    };
  }, [activePortal, router, setIsSearchOpen]);

  const isPublicPath =
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password" ||
    pathname === "/design" ||
    pathname === "/motion-playground" ||
    pathname === "/unauthorized";

  const isStandalone =
    pathname === "/login" ||
    pathname === "/change-password" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password" ||
    pathname === "/design" ||
    pathname === "/motion-playground" ||
    pathname === "/unauthorized" ||
    !activePortal;

  useEffect(() => {
    if (!activePortal && !isPublicPath && pathname !== "/change-password") {
      router.replace("/login");
    }
  }, [activePortal, isPublicPath, pathname, router]);

  if (isStandalone) {
    const blockedProtected = !activePortal && !isPublicPath && pathname !== "/change-password";
    return (
      <MotionProvider>
        <main id="main-content" className="min-h-screen bg-page text-neutral-900">
          {blockedProtected ? null : (
            <PageTransition routeKey={pathname}>{children}</PageTransition>
          )}
          <ToastContainer />
          <GlobalSearchModal onOpenShortcuts={() => setShowShortcuts(true)} />
          <ShortcutHelpModal isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />
        </main>
      </MotionProvider>
    );
  }

  return (
    <MotionProvider>
      <div className="min-h-screen bg-page text-neutral-900 w-full">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3 focus:py-1.5 focus:bg-brand-cta focus:text-white focus:rounded-[6px] focus:shadow-popover text-xs font-semibold focus:outline-none"
        >
          Skip to main content
        </a>

        <Sidebar
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
          collapsed={sidebarCollapsed}
          onToggleCollapse={toggleSidebarCollapse}
        />

        <Topbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          onOpenShortcuts={() => setShowShortcuts(true)}
          sidebarCollapsed={sidebarCollapsed}
          chordPending={chordPending}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className={`min-h-[calc(100vh-56px)] focus:outline-none transition-all duration-200 ${
            sidebarCollapsed ? "lg:pl-[68px]" : "lg:pl-64"
          }`}
        >
          <div className="p-4 sm:p-6 lg:p-8 pb-24 lg:pb-10 max-w-[1440px] mx-auto overflow-x-clip">
            <PageTransition routeKey={`${activePortal || "none"}-${pathname}`}>
              {children}
            </PageTransition>
          </div>
        </main>

        <GlobalSearchModal onOpenShortcuts={() => setShowShortcuts(true)} />
        <ToastContainer />
        <ShortcutHelpModal isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />
      </div>
    </MotionProvider>
  );
}
