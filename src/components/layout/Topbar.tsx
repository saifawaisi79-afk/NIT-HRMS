"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  Bell,
  ChevronDown,
  LogOut,
  CheckCheck,
  Home,
  User,
  Settings,
  Menu,
  Sun,
  Moon,
  MessageSquare,
  Keyboard,
  Palette,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { StatusDot } from "@/components/ui/StatusDot";

const ROUTE_TITLES: Record<string, string> = {
  "/": "Overview",
  "/students": "Student Directory",
  "/faculty": "Faculty Registry",
  "/attendance": "Attendance",
  "/timetable": "Timetable",
  "/subjects": "Subjects & Curriculum",
  "/assignments": "Assignments",
  "/notes": "Study Materials",
  "/exams": "Examinations",
  "/results": "Results & Grades",
  "/leaves": "Leave Requests",
  "/workload": "Teaching Workload",
  "/mentoring": "Student Mentoring",
  "/projects": "Capstone Projects",
  "/notices": "Notices & Circulars",
  "/events": "Events & Workshops",
  "/placements": "Placements",
  "/fees": "Fees & Payments",
  "/admissions": "Admissions",
  "/documents": "Digital Documents",
  "/reports": "Reports",
  "/audit-logs": "Security Audit Trail",
  "/messages": "Messages",
  "/settings": "Profile & Settings",
  "/salary": "Salary & Payroll",
  "/design": "Design System",
};

export interface TopbarProps {
  onOpenMobileMenu?: () => void;
  onOpenShortcuts?: () => void;
  sidebarCollapsed?: boolean;
}

export default function Topbar({
  onOpenMobileMenu,
  onOpenShortcuts,
  sidebarCollapsed = false,
}: TopbarProps) {
  const pathname = usePathname();
  const {
    activePortal,
    exitPortal,
    currentRole,
    currentUser,
    notifications,
    markNotificationsAsRead,
    setIsSearchOpen,
  } = useDepartment();

  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadMsgCount, setUnreadMsgCount] = useState(0);
  const [isDark, setIsDark] = useState(false);

  const profileTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    setIsDark(next);
    try {
      localStorage.setItem("csex-theme", next ? "dark" : "light");
    } catch {}
  };

  function buildUserIdForTopbar(role: string | null): string {
    if (role === "Student") return "student-1NT23CS042";
    if (role === "Faculty") return "faculty-CSE-FAC-001";
    if (role === "HOD") return "hod-HOD-CSE-001";
    if (role === "Administration") return "administration-ADMIN-001";
    if (role === "IT") return "it-IT-001";
    return "unknown";
  }

  useEffect(() => {
    if (!activePortal) return;
    const fetchUnread = async () => {
      try {
        const res = await fetch("/api/messages/unread-count", {
          headers: {
            "x-portal-role": activePortal,
            "x-user-id": buildUserIdForTopbar(activePortal),
            "x-user-name": currentUser.name,
          },
        });
        const data = await res.json();
        if (data.success) setUnreadMsgCount(data.data.total);
      } catch {}
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 5000);
    return () => clearInterval(interval);
  }, [activePortal, currentUser.name]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowProfileMenu(false);
        setShowNotifications(false);
      }
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const initials =
    currentRole === "HOD"
      ? "RK"
      : currentRole === "Faculty"
        ? "PS"
        : currentRole === "Student"
          ? "SA"
          : "AD";

  const baseRoute = "/" + (pathname.split("/")[1] || "");
  const pageTitle = ROUTE_TITLES[baseRoute] || (pathname.startsWith("/subjects/") ? "Subject Details" : "Workspace");
  const portal = activePortal ?? "HOD";

  return (
    <header
      className={`sticky top-0 z-40 bg-page/90 backdrop-blur-md border-b border-border-subtle h-14 flex items-center px-3 sm:px-5 lg:px-8 transition-all duration-200 ${
        sidebarCollapsed ? "lg:pl-[88px]" : "lg:pl-[284px]"
      }`}
    >
      <div className="w-full max-w-[1440px] mx-auto flex items-center justify-between gap-3">
        {/* LEFT: Mobile brand trigger OR Desktop context breadcrumb */}
        <div className="flex items-center gap-2.5 min-w-0">
          {onOpenMobileMenu && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Open navigation menu"
              className="lg:hidden w-10 h-10 rounded-[8px] bg-surface shadow-card flex items-center justify-center text-neutral-700 hover:text-neutral-900"
            >
              <Menu strokeWidth={1.6} className="w-4 h-4" />
            </button>
          )}

          <div className="flex items-center gap-2 min-w-0">
            <span className="lg:hidden font-serif font-medium text-base text-neutral-900 truncate">
              CSE Nexus
            </span>
            <div className="hidden lg:flex items-center gap-2 text-xs text-neutral-500">
              <span className="font-medium text-neutral-700">{portal} Workspace</span>
              <span className="text-neutral-300">/</span>
              <span className="font-medium text-neutral-900">{pageTitle}</span>
              <span className="text-neutral-300">•</span>
              <StatusDot label="Odd Sem 2026–27" variant="brand" size="sm" />
            </div>
          </div>
        </div>

        {/* RIGHT: Slim Utility Controls (Command Palette, Shortcuts, Theme, Messages, Bell, Profile) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className="flex items-center gap-2 px-2.5 h-10 lg:h-8 rounded-[6px] bg-surface shadow-card hover:shadow-elevated text-neutral-500 hover:text-neutral-900 transition-all text-xs focus-visible:outline-none focus-ring"
            title="Command Palette (Cmd+K)"
            aria-label="Command Palette"
          >
            <Search strokeWidth={1.6} className="w-3.5 h-3.5 text-neutral-400" />
            <span className="hidden md:inline text-neutral-500">Search or jump...</span>
            <kbd className="hidden sm:inline px-1.5 py-0.5 rounded-[4px] text-[10px] bg-surface-sunken text-neutral-500 font-mono leading-none">
              ⌘K
            </kbd>
          </button>

          {onOpenShortcuts && (
            <button
              type="button"
              onClick={onOpenShortcuts}
              className="hidden sm:flex w-8 h-8 rounded-[6px] bg-surface shadow-card hover:bg-surface-subtle items-center justify-center text-neutral-600 hover:text-neutral-900 transition-colors focus-visible:outline-none focus-ring"
              title="Keyboard Shortcuts (?)"
              aria-label="Keyboard Shortcuts"
            >
              <Keyboard strokeWidth={1.6} className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            className="w-10 h-10 lg:w-8 lg:h-8 rounded-[6px] bg-surface shadow-card hover:bg-surface-subtle flex items-center justify-center text-neutral-600 hover:text-neutral-900 transition-colors focus-visible:outline-none focus-ring"
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDark ? (
              <Sun strokeWidth={1.6} className="w-3.5 h-3.5 text-accent-600" />
            ) : (
              <Moon strokeWidth={1.6} className="w-3.5 h-3.5" />
            )}
          </button>

          <Link
            href="/messages"
            className="relative w-10 h-10 lg:w-8 lg:h-8 rounded-[6px] bg-surface shadow-card hover:bg-surface-subtle flex items-center justify-center text-neutral-600 hover:text-neutral-900 transition-colors focus-visible:outline-none focus-ring"
            title="Messages"
            aria-label="Messages"
          >
            <MessageSquare strokeWidth={1.6} className="w-3.5 h-3.5" />
            {unreadMsgCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] bg-danger-solid text-white rounded-full text-[9px] font-bold flex items-center justify-center ring-2 ring-surface px-0.5 tabular-nums">
                {unreadMsgCount > 9 ? "9+" : unreadMsgCount}
              </span>
            )}
          </Link>

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowNotifications((v) => !v);
                setShowProfileMenu(false);
              }}
              className="relative w-10 h-10 lg:w-8 lg:h-8 rounded-[6px] bg-surface shadow-card hover:bg-surface-subtle flex items-center justify-center text-neutral-600 hover:text-neutral-900 transition-colors focus-visible:outline-none focus-ring"
              title="Notifications"
              aria-label="Notifications"
            >
              <Bell strokeWidth={1.6} className="w-3.5 h-3.5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] bg-danger-solid text-white rounded-full text-[9px] font-bold flex items-center justify-center ring-2 ring-surface px-0.5 tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                <div className="fixed left-4 right-4 top-16 sm:left-auto sm:right-0 sm:top-full sm:absolute mt-1.5 sm:w-80 p-2 bg-surface rounded-[12px] shadow-popover border border-neutral-200 z-50 animate-fade-in text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-border-subtle mb-2 px-1.5">
                    <span className="font-semibold text-neutral-900">Notifications</span>
                    <button
                      type="button"
                      onClick={markNotificationsAsRead}
                      className="text-[11px] text-brand-700 font-medium hover:underline flex items-center gap-1"
                    >
                      <CheckCheck strokeWidth={1.5} className="w-3 h-3" />
                      Mark all read
                    </button>
                  </div>
                  <div className="space-y-1 max-h-64 overflow-y-auto">
                    {notifications.map((n) => (
                      <div key={n.id} className="p-2.5 rounded-[8px] bg-surface-subtle border border-border-subtle">
                        <p className="font-medium text-neutral-900 text-xs">{n.title}</p>
                        <p className="text-[11px] text-neutral-500 mt-0.5 leading-relaxed">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Profile Menu */}
          <div
            className="relative"
            onMouseEnter={() => {
              if (profileTimeoutRef.current) clearTimeout(profileTimeoutRef.current);
              setShowProfileMenu(true);
            }}
            onMouseLeave={() => {
              profileTimeoutRef.current = setTimeout(() => setShowProfileMenu(false), 180);
            }}
          >
            <button
              type="button"
              onClick={() => {
                setShowProfileMenu((v) => !v);
                setShowNotifications(false);
              }}
              className="flex items-center gap-1.5 h-10 lg:h-8 px-2 rounded-[6px] bg-surface shadow-card hover:bg-surface-subtle transition-colors focus-visible:outline-none focus-ring"
              aria-label="Account menu"
            >
              <span className="w-5 h-5 rounded-[5px] bg-brand-100 text-brand-800 font-semibold text-[10px] flex items-center justify-center">
                {initials}
              </span>
              <span className="hidden xl:inline text-xs font-medium text-neutral-800 max-w-[92px] truncate">
                {currentUser.name.split(" ")[0]}
              </span>
              <ChevronDown
                strokeWidth={1.6}
                className={`w-3 h-3 text-neutral-400 transition-transform duration-150 ${
                  showProfileMenu ? "rotate-180" : ""
                }`}
              />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 top-full pt-1.5 w-60 z-50 animate-fade-in text-xs">
                <div className="p-1.5 bg-surface rounded-[12px] shadow-popover border border-neutral-200">
                  <div className="px-2.5 py-2 border-b border-border-subtle mb-1">
                    <p className="font-semibold text-neutral-900 truncate">{currentUser.name}</p>
                    <p className="text-[11px] text-neutral-500 truncate">{currentUser.designation}</p>
                  </div>

                  <Link
                    href="/settings"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-[6px] text-neutral-700 hover:bg-surface-subtle hover:text-neutral-900 transition-colors"
                  >
                    <User strokeWidth={1.5} className="w-3.5 h-3.5 text-neutral-400" />
                    <span>My Profile &amp; Preferences</span>
                  </Link>

                  <Link
                    href="/settings"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-[6px] text-neutral-700 hover:bg-surface-subtle hover:text-neutral-900 transition-colors"
                  >
                    <Settings strokeWidth={1.5} className="w-3.5 h-3.5 text-neutral-400" />
                    <span>Account Settings</span>
                  </Link>

                  <Link
                    href="/design"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-[6px] text-neutral-700 hover:bg-surface-subtle hover:text-neutral-900 transition-colors"
                  >
                    <Palette strokeWidth={1.5} className="w-3.5 h-3.5 text-neutral-400" />
                    <span>Design System Showcase</span>
                  </Link>

                  <div className="my-1 border-t border-border-subtle" />

                  <button
                    type="button"
                    onClick={() => {
                      exitPortal();
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-[6px] text-neutral-700 hover:bg-surface-subtle hover:text-neutral-900 transition-colors text-left"
                  >
                    <Home strokeWidth={1.5} className="w-3.5 h-3.5 text-neutral-400" />
                    <span>Switch Workspace Portal</span>
                  </button>

                  <Link
                    href="/login"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-[6px] text-danger hover:bg-danger-bg font-medium transition-colors"
                  >
                    <LogOut strokeWidth={1.5} className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
