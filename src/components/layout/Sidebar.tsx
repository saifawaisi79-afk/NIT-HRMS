"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MOTION_SPRINGS, MOTION_TRANSITIONS } from "@/lib/motion";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  CalendarCheck,
  CalendarDays,
  BookOpen,
  FolderDown,
  CalendarOff,
  BellRing,
  Calendar,
  Briefcase,
  BarChart3,
  Settings,
  LogOut,
  Clock,
  UserCheck,
  CreditCard,
  UserPlus,
  ScrollText,
  Building2,
  MessageSquare,
  ClipboardList,
  FilePenLine,
  Wallet,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  ArrowLeftRight,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Avatar } from "@/components/ui/Avatar";

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number | string }>;
  badge?: string;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

export interface SidebarProps {
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export default function Sidebar({
  mobileOpen = false,
  setMobileOpen,
  collapsed = false,
  onToggleCollapse,
}: SidebarProps) {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const { activePortal, currentRole, currentUser, exitPortal } = useDepartment();
  const [unreadMsgCount, setUnreadMsgCount] = useState(0);

  function buildUserId(role: string): string {
    if (role === "Student") return "student-1NT23CS042";
    if (role === "Faculty") return "faculty-CSE-FAC-001";
    if (role === "HOD") return "hod-HOD-CSE-001";
    if (role === "Administration") return "administration-ADMIN-001";
    if (role === "IT") return "it-IT-001";
    return `unknown-${role}`;
  }

  useEffect(() => {
    if (!activePortal) return;
    const fetchUnread = async () => {
      try {
        const res = await fetch("/api/messages/unread-count", {
          headers: {
            "x-portal-role": activePortal,
            "x-user-id": buildUserId(activePortal),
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

  const portal =
    activePortal ||
    (currentRole === "Student"
      ? "Student"
      : currentRole === "Faculty"
        ? "Faculty"
        : currentRole === "Super Admin"
          ? "Administration"
          : "HOD");

  const msgBadge =
    unreadMsgCount > 0 ? (unreadMsgCount > 9 ? "9+" : String(unreadMsgCount)) : undefined;

  const getNavigationSections = (): NavSection[] => {
    if (portal === "Student") {
      return [
        {
          title: "Academics",
          items: [
            { name: "Dashboard", href: "/", icon: LayoutDashboard },
            { name: "My Subjects", href: "/subjects", icon: BookOpen },
            { name: "Timetable", href: "/timetable", icon: CalendarDays },
            { name: "Attendance", href: "/attendance", icon: CalendarCheck },
          ],
        },
        {
          title: "Learning",
          items: [
            { name: "Assignments", href: "/assignments", icon: ClipboardList, badge: "2" },
            { name: "Study Materials", href: "/notes", icon: FolderDown },
            { name: "Capstone Projects", href: "/projects", icon: BookOpen },
          ],
        },
        {
          title: "Exams",
          items: [
            { name: "Examinations", href: "/exams", icon: FilePenLine },
            { name: "Results & Grades", href: "/results", icon: BarChart3 },
          ],
        },
        {
          title: "Finance",
          items: [
            { name: "Fees & Payments", href: "/fees", icon: Wallet, badge: "1" },
          ],
        },
        {
          title: "Campus",
          items: [
            { name: "Messages", href: "/messages", icon: MessageSquare, badge: msgBadge },
            { name: "Leave Requests", href: "/leaves", icon: CalendarOff },
            { name: "Placements", href: "/placements", icon: Briefcase },
            { name: "Circulars & Notices", href: "/notices", icon: BellRing },
            { name: "Department Events", href: "/events", icon: Calendar },
            { name: "Digital Documents", href: "/documents", icon: FolderDown },
            { name: "Profile & Settings", href: "/settings", icon: Settings },
          ],
        },
      ];
    }

    if (portal === "Faculty") {
      return [
        {
          title: "Academics",
          items: [
            { name: "Dashboard", href: "/", icon: LayoutDashboard },
            { name: "My Classes", href: "/timetable", icon: CalendarDays },
            { name: "Attendance Register", href: "/attendance", icon: CalendarCheck },
            { name: "Assigned Subjects", href: "/subjects", icon: BookOpen },
          ],
        },
        {
          title: "Learning & Exams",
          items: [
            { name: "Assignments Queue", href: "/assignments", icon: ClipboardList, badge: "14" },
            { name: "Study Materials", href: "/notes", icon: FolderDown },
            { name: "CIE & Marks Entry", href: "/exams", icon: FilePenLine },
            { name: "Student Projects", href: "/projects", icon: BookOpen },
          ],
        },
        {
          title: "Faculty & Campus",
          items: [
            { name: "Teaching Workload", href: "/workload", icon: Clock },
            { name: "Student Mentoring", href: "/mentoring", icon: UserCheck, badge: "4" },
            { name: "Salary & Payslips", href: "/salary", icon: CreditCard },
            { name: "Leave Applications", href: "/leaves", icon: CalendarOff, badge: "1" },
            { name: "Faculty Directory", href: "/faculty", icon: Users },
            { name: "Department Reports", href: "/reports", icon: BarChart3 },
            { name: "Notices & Events", href: "/notices", icon: BellRing },
            { name: "Messages", href: "/messages", icon: MessageSquare, badge: msgBadge },
            { name: "Profile & Settings", href: "/settings", icon: Settings },
          ],
        },
      ];
    }

    if (portal === "Administration") {
      return [
        {
          title: "Institutional Core",
          items: [
            { name: "Admin Dashboard", href: "/", icon: LayoutDashboard },
            { name: "Student Registry", href: "/students", icon: GraduationCap },
            { name: "Faculty Registry", href: "/faculty", icon: Users },
            { name: "Curriculum Setup", href: "/subjects", icon: BookOpen },
            { name: "Central Attendance", href: "/attendance", icon: CalendarCheck },
            { name: "Timetable Matrix", href: "/timetable", icon: CalendarDays },
            { name: "Exams Administration", href: "/exams", icon: FilePenLine },
          ],
        },
        {
          title: "Finance & Admissions",
          items: [
            { name: "Fee Management", href: "/fees", icon: Wallet, badge: "5" },
            { name: "Payroll & Salaries", href: "/salary", icon: CreditCard },
            { name: "B.Tech Admissions", href: "/admissions", icon: UserPlus, badge: "4" },
            { name: "Leave Sanctions", href: "/leaves", icon: CalendarOff },
          ],
        },
        {
          title: "Governance & Campus",
          items: [
            { name: "Accreditation Reports", href: "/reports", icon: BarChart3 },
            { name: "Documents Vault", href: "/documents", icon: FolderDown },
            { name: "Placements", href: "/placements", icon: Briefcase },
            { name: "Notices & Circulars", href: "/notices", icon: BellRing },
            { name: "College Events", href: "/events", icon: Calendar },
            { name: "Audit Trail", href: "/audit-logs", icon: ScrollText },
            { name: "Messages", href: "/messages", icon: MessageSquare, badge: msgBadge },
            { name: "Settings", href: "/settings", icon: Settings },
          ],
        },
      ];
    }

    if (portal === "IT") {
      return [
        {
          title: "Platform & Security",
          items: [
            { name: "IT Console", href: "/", icon: LayoutDashboard },
            { name: "Security Audit Trail", href: "/audit-logs", icon: ScrollText },
            { name: "Student Directory", href: "/students", icon: GraduationCap },
            { name: "Faculty Registry", href: "/faculty", icon: Users },
            { name: "Payroll Systems", href: "/salary", icon: CreditCard },
            { name: "Messages", href: "/messages", icon: MessageSquare, badge: msgBadge },
            { name: "System Settings", href: "/settings", icon: Settings },
          ],
        },
      ];
    }

    // Default: HOD Portal
    return [
      {
        title: "Academics",
        items: [
          { name: "HOD Dashboard", href: "/", icon: LayoutDashboard },
          { name: "Faculty Registry", href: "/faculty", icon: Users },
          { name: "Student Directory", href: "/students", icon: GraduationCap },
          { name: "Attendance Monitor", href: "/attendance", icon: CalendarCheck, badge: "4" },
          { name: "Timetable Matrix", href: "/timetable", icon: CalendarDays },
          { name: "Curriculum & Courses", href: "/subjects", icon: BookOpen },
        ],
      },
      {
        title: "Learning & Exams",
        items: [
          { name: "Examinations & CIE", href: "/exams", icon: FilePenLine },
          { name: "Semester Results", href: "/results", icon: BarChart3 },
          { name: "Assignments Ledger", href: "/assignments", icon: ClipboardList, badge: "3" },
          { name: "Faculty Workload", href: "/workload", icon: Clock },
          { name: "Student Mentoring", href: "/mentoring", icon: UserCheck },
          { name: "Study Repository", href: "/notes", icon: FolderDown },
        ],
      },
      {
        title: "Finance & Campus",
        items: [
          { name: "Fee Clearance", href: "/fees", icon: Wallet, badge: "6" },
          { name: "Faculty Payroll", href: "/salary", icon: CreditCard },
          { name: "Leave Approvals", href: "/leaves", icon: CalendarOff, badge: "5" },
          { name: "Placement Drives", href: "/placements", icon: Briefcase },
          { name: "Capstone Projects", href: "/projects", icon: Building2 },
          { name: "NBA / NAAC Reports", href: "/reports", icon: BarChart3 },
          { name: "Notices & Events", href: "/notices", icon: BellRing },
          { name: "Messages", href: "/messages", icon: MessageSquare, badge: msgBadge },
          { name: "Profile & Settings", href: "/settings", icon: Settings },
        ],
      },
    ];
  };

  const navigationSections = getNavigationSections();

  const renderSidebarContent = (isCollapsedDesktop: boolean) => (
    <div className="flex flex-col h-full bg-sidebar-bg text-sidebar-text border-r border-sidebar-border">
      {/* Brand Masthead + Collapse Toggle */}
      <div
        className={`h-14 px-3.5 border-b border-sidebar-border flex items-center shrink-0 ${
          isCollapsedDesktop ? "justify-center" : "justify-between"
        }`}
      >
        <Link
          href="/"
          onClick={() => setMobileOpen && setMobileOpen(false)}
          className="flex items-center gap-2.5 min-w-0 focus-visible:outline-none focus-ring rounded-[6px]"
        >
          <div className="w-8 h-8 rounded-[8px] bg-brand-600 text-white flex items-center justify-center font-serif font-semibold text-sm shrink-0 tracking-tight">
            N
          </div>
          {!isCollapsedDesktop && (
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-white tracking-tight truncate">
                CSE Nexus
              </p>
              <p className="text-[10px] font-mono text-sidebar-label uppercase tracking-wider truncate">
                {portal} • Odd 2026
              </p>
            </div>
          )}
        </Link>

        {/* Desktop Collapse Button */}
        {onToggleCollapse && !mobileOpen && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsedDesktop ? "Expand sidebar" : "Collapse sidebar"}
            title={isCollapsedDesktop ? "Expand sidebar" : "Collapse sidebar"}
            className={`hidden lg:flex items-center justify-center w-7 h-7 rounded-[6px] text-sidebar-label hover:text-white hover:bg-sidebar-hover transition-colors focus-visible:outline-none focus-ring ${
              isCollapsedDesktop ? "hidden" : ""
            }`}
          >
            <PanelLeftClose className="w-4 h-4" strokeWidth={1.6} />
          </button>
        )}

        {/* Mobile Close Button */}
        {mobileOpen && setMobileOpen && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden flex items-center justify-center w-9 h-9 rounded-[6px] text-sidebar-text hover:text-white hover:bg-sidebar-hover"
          >
            <X className="w-4 h-4" strokeWidth={1.6} />
          </button>
        )}
      </div>

      {/* Expand trigger when collapsed on desktop */}
      {isCollapsedDesktop && onToggleCollapse && (
        <div className="hidden lg:flex justify-center py-2 border-b border-sidebar-border">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="flex items-center justify-center w-9 h-8 rounded-[6px] text-sidebar-label hover:text-white hover:bg-sidebar-hover transition-colors"
          >
            <PanelLeftOpen className="w-4 h-4" strokeWidth={1.6} />
          </button>
        </div>
      )}

      {/* Navigation Sections */}
      <div className="flex-1 px-2.5 py-3 overflow-y-auto space-y-4">
        {navigationSections.map((section) => (
          <div key={section.title} className="space-y-0.5">
            {!isCollapsedDesktop && (
              <p className="px-2.5 pb-1 text-[10px] font-semibold tracking-[0.07em] text-sidebar-label uppercase">
                {section.title}
              </p>
            )}
            <nav className="space-y-0.5" aria-label={section.title}>
              {section.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(item.href));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    title={isCollapsedDesktop ? item.name : undefined}
                    onClick={() => setMobileOpen && setMobileOpen(false)}
                    className={`flex items-center ${
                      isCollapsedDesktop ? "justify-center px-2" : "justify-between px-2.5"
                    } py-2 lg:py-1.5 min-h-[42px] lg:min-h-0 text-xs rounded-[6px] transition-colors duration-150 group focus-visible:outline-none focus-ring relative ${
                      isActive
                        ? "bg-sidebar-active-bg text-white font-medium"
                        : "text-sidebar-text hover:text-white hover:bg-sidebar-hover font-normal"
                    }`}
                  >
                    {isActive &&
                      (prefersReduced ? (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 inset-y-1.5 w-[2.5px] rounded-full bg-brand-400"
                        />
                      ) : (
                        <motion.span
                          layoutId={isCollapsedDesktop ? "sidebar-rail-collapsed" : "sidebar-rail-expanded"}
                          transition={MOTION_SPRINGS.gentle}
                          aria-hidden="true"
                          className="absolute left-0 inset-y-1.5 w-[2.5px] rounded-full bg-brand-400"
                        />
                      ))}
                    <div className={`flex items-center gap-2.5 min-w-0 ${isCollapsedDesktop ? "" : "flex-1"}`}>
                      <Icon
                        strokeWidth={1.6}
                        className={`w-[16px] h-[16px] shrink-0 transition-[opacity,transform] duration-150 ${
                          isActive
                            ? "text-brand-300 opacity-100"
                            : "text-sidebar-text opacity-75 group-hover:opacity-100 group-hover:translate-x-0.5"
                        }`}
                      />
                      {!isCollapsedDesktop && <span className="truncate">{item.name}</span>}
                    </div>
                    {!isCollapsedDesktop && item.badge && (
                      <motion.span
                        key={`${item.name}-${item.badge}`}
                        initial={prefersReduced ? false : { scale: 0.85, opacity: 0.6 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={MOTION_SPRINGS.badge}
                        className="text-[11px] px-1.5 py-0.5 rounded-[4px] font-mono tabular-nums bg-sidebar-surface text-sidebar-text border border-sidebar-border leading-none"
                      >
                        {item.badge}
                      </motion.span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* Footer User & Portal Switch */}
      <div className="p-2.5 border-t border-sidebar-border bg-sidebar-surface space-y-1.5">
        {!isCollapsedDesktop ? (
          <>
            <div className="flex items-center gap-2.5 p-2 rounded-[8px] bg-sidebar-bg border border-sidebar-border">
              <Avatar
                src={currentUser.avatar}
                name={currentUser.name}
                size="sm"
                tone="brand"
                shape="control"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-white truncate">{currentUser.name}</p>
                <p className="text-[10px] text-sidebar-label truncate">{currentUser.designation}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  exitPortal();
                  setMobileOpen && setMobileOpen(false);
                }}
                className="flex items-center justify-center gap-1.5 h-8 rounded-[6px] border border-sidebar-border bg-sidebar-hover hover:bg-sidebar-active-bg text-[11px] font-medium text-sidebar-text hover:text-white transition-colors"
              >
                <ArrowLeftRight className="w-3 h-3" />
                <span>Switch Role</span>
              </button>
              <Link
                href="/login"
                onClick={() => setMobileOpen && setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 h-8 rounded-[6px] border border-sidebar-border hover:bg-sidebar-hover text-[11px] font-medium text-sidebar-text hover:text-white transition-colors"
              >
                <LogOut className="w-3 h-3" />
                <span>Sign Out</span>
              </Link>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={exitPortal}
              title="Switch Workspace"
              aria-label="Switch Workspace"
              className="w-9 h-9 rounded-[6px] flex items-center justify-center text-sidebar-text hover:text-white hover:bg-sidebar-hover transition-colors"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  // Mobile Bottom Bar items (role-aware 4 primary shortcuts + Menu)
  const bottomTabs: NavItem[] =
    portal === "Student"
      ? [
          { name: "Home", href: "/", icon: LayoutDashboard },
          { name: "Attendance", href: "/attendance", icon: CalendarCheck },
          { name: "Timetable", href: "/timetable", icon: CalendarDays },
          { name: "Fees", href: "/fees", icon: Wallet },
        ]
      : portal === "Faculty"
        ? [
            { name: "Home", href: "/", icon: LayoutDashboard },
            { name: "Attendance", href: "/attendance", icon: CalendarCheck },
            { name: "Classes", href: "/timetable", icon: CalendarDays },
            { name: "Messages", href: "/messages", icon: MessageSquare },
          ]
        : portal === "IT"
          ? [
              { name: "Console", href: "/", icon: LayoutDashboard },
              { name: "Audit", href: "/audit-logs", icon: ScrollText },
              { name: "Students", href: "/students", icon: GraduationCap },
              { name: "Messages", href: "/messages", icon: MessageSquare },
            ]
          : [
              { name: "Home", href: "/", icon: LayoutDashboard },
              { name: "Students", href: "/students", icon: GraduationCap },
              { name: "Attendance", href: "/attendance", icon: CalendarCheck },
              { name: "Messages", href: "/messages", icon: MessageSquare },
            ];

  return (
    <>
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={MOTION_TRANSITIONS.fastEnter}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] lg:hidden"
            onClick={() => setMobileOpen && setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Desktop Fixed Rail + Mobile Slide-in Sheet */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 transition-all duration-200 ease-out lg:translate-x-0 ${
          collapsed ? "lg:w-[68px]" : "lg:w-64"
        } w-72 ${mobileOpen ? "translate-x-0 shadow-modal" : "-translate-x-full"}`}
      >
        {renderSidebarContent(collapsed && !mobileOpen)}
      </aside>

      {/* Mobile Bottom Tab Bar (>= 44px touch targets) */}
      <nav
        data-mobile-nav="true"
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface/95 backdrop-blur-md border-t border-border-subtle px-1 py-1 grid grid-cols-5 items-center"
      >
        {bottomTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            pathname === tab.href || (tab.href !== "/" && pathname.startsWith(tab.href));
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center min-h-[46px] rounded-[8px] text-[10px] font-medium gap-0.5 transition-colors ${
                isActive ? "text-brand-700 font-semibold" : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2 : 1.6} />
              <span className="truncate">{tab.name}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileOpen && setMobileOpen(true)}
          aria-label="Open full navigation menu"
          className="flex flex-col items-center justify-center min-h-[46px] rounded-[8px] text-[10px] font-medium gap-0.5 text-neutral-500 hover:text-neutral-900 transition-colors"
        >
          <Menu className="w-[18px] h-[18px]" strokeWidth={1.6} />
          <span>More</span>
        </button>
      </nav>
    </>
  );
}
