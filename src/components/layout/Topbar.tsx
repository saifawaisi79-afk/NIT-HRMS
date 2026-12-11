"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  ChevronDown,
  HelpCircle,
  X,
  Search,
  CheckCheck,
  User,
  LogOut,
  GraduationCap,
  Users,
  CalendarCheck,
  CalendarDays,
  BookOpen,
  Award,
  FileText,
  FolderDown,
  CalendarOff,
  BellRing,
  Calendar,
  Briefcase,
  BarChart3,
  UserPlus,
  Activity,
  CreditCard,
  Receipt,
  ShieldCheck,
  ScrollText,
  Settings,
  MessageSquare,
  Building2,
  UserCheck,
  Clock,
  TrendingUp,
  LayoutDashboard,
  GanttChartSquare,
  BookMarked,
  ClipboardList,
  FileBadge,
  FolderOpen,
  Lock,
  HeartHandshake,
  Menu,
  Home,
  Sun,
  Moon,
} from "lucide-react";
import { useDepartment, PortalType } from "@/context/DepartmentContext";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number | string }>;
}

interface NavGroup {
  key: string;
  label: string;
  items: NavItem[];
  activePaths?: string[];
}

type NavConfig = {
  groups: NavGroup[];
  helpItems: NavItem[];
  profileLabel: string;
  profileItems: NavItem[];
};

const NAV_CONFIG: Record<PortalType, NavConfig> = {
  Student: {
    groups: [
      {
        key: "dept",
        label: "CSE Department",
        activePaths: ["/faculty", "/notices"],
        items: [
          { label: "Department Overview", href: "/", icon: LayoutDashboard },
          { label: "Faculty Directory", href: "/faculty", icon: Users },
          { label: "Academic Programs", href: "/subjects", icon: BookOpen },
          { label: "Academic Calendar", href: "/events", icon: CalendarDays },
          { label: "Department Circulars", href: "/notices", icon: BellRing },
        ],
      },
      {
        key: "academics",
        label: "Academics",
        activePaths: ["/subjects", "/timetable", "/attendance", "/assignments", "/notes", "/fees"],
        items: [
          { label: "My Subjects", href: "/subjects", icon: BookOpen },
          { label: "Timetable", href: "/timetable", icon: CalendarDays },
          { label: "Attendance Record", href: "/attendance", icon: CalendarCheck },
          { label: "Assignments", href: "/assignments", icon: FileText },
          { label: "Study Materials", href: "/notes", icon: FolderDown },
          { label: "Fee Ledger", href: "/fees", icon: CreditCard },
        ],
      },
      {
        key: "learning",
        label: "My Learning",
        activePaths: ["/projects", "/mentoring", "/results"],
        items: [
          { label: "Courses", href: "/subjects", icon: BookMarked },
          { label: "Capstone Projects", href: "/projects", icon: BookOpen },
          { label: "Mentoring Log", href: "/mentoring", icon: HeartHandshake },
          { label: "Academic Progress", href: "/results", icon: TrendingUp },
        ],
      },
      {
        key: "exams",
        label: "Examinations",
        activePaths: ["/exams", "/results"],
        items: [
          { label: "Exam Schedule & CIE", href: "/exams", icon: CalendarCheck },
          { label: "Semester Results", href: "/results", icon: BarChart3 },
          { label: "Grade Sheet", href: "/results", icon: Award },
        ],
      },
      {
        key: "campus",
        label: "Campus",
        activePaths: ["/placements", "/events"],
        items: [
          { label: "Circulars", href: "/notices", icon: BellRing },
          { label: "Events & Seminars", href: "/events", icon: Calendar },
          { label: "Placement Drives", href: "/placements", icon: Briefcase },
        ],
      },
    ],
    helpItems: [
      { label: "Help Center", href: "/settings", icon: HelpCircle },
      { label: "Department Contact", href: "/notices", icon: MessageSquare },
      { label: "Leave Application", href: "/leaves", icon: ClipboardList },
    ],
    profileLabel: "Student Profile",
    profileItems: [
      { label: "My Profile", href: "/settings", icon: User },
      { label: "Account Settings", href: "/settings", icon: Settings },
    ],
  },

  Faculty: {
    groups: [
      {
        key: "dept",
        label: "CSE Department",
        activePaths: ["/notices"],
        items: [
          { label: "Department Overview", href: "/", icon: LayoutDashboard },
          { label: "Faculty Directory", href: "/faculty", icon: Users },
          { label: "Academic Calendar", href: "/events", icon: CalendarDays },
          { label: "Department Notices", href: "/notices", icon: BellRing },
        ],
      },
      {
        key: "teaching",
        label: "Teaching",
        activePaths: ["/timetable", "/attendance", "/assignments", "/notes"],
        items: [
          { label: "My Classes", href: "/timetable", icon: CalendarDays },
          { label: "Class Timetable", href: "/timetable", icon: GanttChartSquare },
          { label: "Mark Attendance", href: "/attendance", icon: CalendarCheck },
          { label: "Assignments", href: "/assignments", icon: FileText },
          { label: "Course Materials", href: "/notes", icon: FolderDown },
        ],
      },
      {
        key: "students",
        label: "Students",
        activePaths: ["/students", "/mentoring"],
        items: [
          { label: "Student Directory", href: "/students", icon: GraduationCap },
          { label: "Assigned Mentees", href: "/mentoring", icon: HeartHandshake },
          { label: "Student Performance", href: "/results", icon: TrendingUp },
          { label: "Attendance Shortage", href: "/attendance", icon: CalendarCheck },
        ],
      },
      {
        key: "academics",
        label: "Academics",
        activePaths: ["/subjects", "/exams", "/results"],
        items: [
          { label: "Subject Allotment", href: "/subjects", icon: BookOpen },
          { label: "CIE Marks Entry", href: "/exams", icon: Award },
          { label: "Evaluations", href: "/exams", icon: FileBadge },
          { label: "Results Ledger", href: "/results", icon: BarChart3 },
        ],
      },
      {
        key: "admin",
        label: "Administration",
        activePaths: ["/leaves", "/workload", "/reports", "/salary"],
        items: [
          { label: "Salary & Payslips", href: "/salary", icon: CreditCard },
          { label: "Leave Applications", href: "/leaves", icon: CalendarOff },
          { label: "Weekly Workload", href: "/workload", icon: Clock },
          { label: "Circulars", href: "/notices", icon: BellRing },
          { label: "Reports", href: "/reports", icon: BarChart3 },
        ],
      },
    ],
    helpItems: [
      { label: "Help Center", href: "/settings", icon: HelpCircle },
      { label: "HOD Office Contact", href: "/notices", icon: MessageSquare },
      { label: "Submit Request", href: "/leaves", icon: ClipboardList },
    ],
    profileLabel: "Faculty Profile",
    profileItems: [
      { label: "My Profile", href: "/settings", icon: User },
      { label: "Account Settings", href: "/settings", icon: Settings },
    ],
  },

  HOD: {
    groups: [
      {
        key: "dept",
        label: "CSE Department",
        activePaths: ["/notices"],
        items: [
          { label: "Department Overview", href: "/", icon: LayoutDashboard },
          { label: "Academic Calendar", href: "/events", icon: CalendarDays },
          { label: "Department Info", href: "/subjects", icon: BookOpen },
          { label: "Department Notices", href: "/notices", icon: BellRing },
        ],
      },
      {
        key: "academics",
        label: "Academics",
        activePaths: ["/subjects", "/timetable", "/attendance", "/exams", "/results"],
        items: [
          { label: "Curriculum & Courses", href: "/subjects", icon: BookOpen },
          { label: "Course Allocation", href: "/workload", icon: GanttChartSquare },
          { label: "Timetable Matrix", href: "/timetable", icon: CalendarDays },
          { label: "Attendance Register", href: "/attendance", icon: CalendarCheck },
          { label: "Examinations Ledger", href: "/exams", icon: Award },
          { label: "Results Audit", href: "/results", icon: BarChart3 },
        ],
      },
      {
        key: "faculty",
        label: "Faculty",
        activePaths: ["/faculty", "/workload", "/leaves", "/salary"],
        items: [
          { label: "Faculty Directory", href: "/faculty", icon: Users },
          { label: "Workload Balancing", href: "/workload", icon: Clock },
          { label: "Faculty Attendance", href: "/attendance", icon: CalendarCheck },
          { label: "Payroll Ledger", href: "/salary", icon: CreditCard },
          { label: "Leave Sanctions", href: "/leaves", icon: CalendarOff },
        ],
      },
      {
        key: "students",
        label: "Students",
        activePaths: ["/students", "/mentoring", "/projects", "/fees"],
        items: [
          { label: "Student Registry", href: "/students", icon: GraduationCap },
          { label: "Attendance Overview", href: "/attendance", icon: CalendarCheck },
          { label: "Fee Dues & Clearances", href: "/fees", icon: Receipt },
          { label: "Academic Performance", href: "/results", icon: TrendingUp },
          { label: "At-Risk Mentoring", href: "/mentoring", icon: Activity },
          { label: "Capstone Projects", href: "/projects", icon: BookOpen },
        ],
      },
      {
        key: "department",
        label: "Department",
        activePaths: ["/events", "/placements"],
        items: [
          { label: "Notice Board", href: "/notices", icon: BellRing },
          { label: "Events & Workshops", href: "/events", icon: Calendar },
          { label: "Placement Drives", href: "/placements", icon: Briefcase },
          { label: "Academic Calendar", href: "/events", icon: CalendarDays },
        ],
      },
      {
        key: "reports",
        label: "Reports",
        activePaths: ["/reports", "/audit-logs"],
        items: [
          { label: "Attendance Register", href: "/reports", icon: CalendarCheck },
          { label: "Results Analysis", href: "/reports", icon: BarChart3 },
          { label: "Workload Summary", href: "/workload", icon: Clock },
          { label: "Placement Statistics", href: "/reports", icon: Briefcase },
          { label: "NBA / NAAC Audit", href: "/reports", icon: FolderOpen },
        ],
      },
    ],
    helpItems: [
      { label: "Help Center", href: "/settings", icon: HelpCircle },
      { label: "System Support", href: "/settings", icon: MessageSquare },
      { label: "Submit Request", href: "/leaves", icon: ClipboardList },
    ],
    profileLabel: "HOD Profile",
    profileItems: [
      { label: "My Profile", href: "/settings", icon: User },
      { label: "Department Settings", href: "/settings", icon: Building2 },
      { label: "Account Settings", href: "/settings", icon: Settings },
    ],
  },

  Administration: {
    groups: [
      {
        key: "college",
        label: "College Administration",
        activePaths: ["/reports"],
        items: [
          { label: "College Overview", href: "/", icon: LayoutDashboard },
          { label: "Departments", href: "/reports", icon: Building2 },
          { label: "Academic Programs", href: "/subjects", icon: BookOpen },
          { label: "Academic Calendar", href: "/events", icon: CalendarDays },
          { label: "Institutional Notices", href: "/notices", icon: BellRing },
        ],
      },
      {
        key: "academics",
        label: "Academics",
        activePaths: ["/subjects", "/exams"],
        items: [
          { label: "Departments", href: "/reports", icon: Building2 },
          { label: "Programs", href: "/subjects", icon: GraduationCap },
          { label: "Academic Years", href: "/events", icon: CalendarDays },
          { label: "Semesters", href: "/timetable", icon: GanttChartSquare },
          { label: "Course Master", href: "/subjects", icon: BookOpen },
          { label: "Examinations Admin", href: "/exams", icon: Award },
        ],
      },
      {
        key: "people",
        label: "People",
        activePaths: ["/students", "/faculty"],
        items: [
          { label: "Student Registry", href: "/students", icon: GraduationCap },
          { label: "Faculty Registry", href: "/faculty", icon: Users },
          { label: "Users & Roles", href: "/settings", icon: ShieldCheck },
        ],
      },
      {
        key: "operations",
        label: "Operations",
        activePaths: ["/admissions", "/fees", "/documents", "/leaves", "/events", "/salary"],
        items: [
          { label: "Staff Payroll", href: "/salary", icon: CreditCard },
          { label: "Student Fee Ledger", href: "/fees", icon: CreditCard },
          { label: "B.Tech Admissions", href: "/admissions", icon: UserPlus },
          { label: "Document Vault", href: "/documents", icon: FolderDown },
          { label: "Circulars", href: "/notices", icon: BellRing },
          { label: "College Events", href: "/events", icon: Calendar },
          { label: "Leave Requests", href: "/leaves", icon: ClipboardList },
        ],
      },
      {
        key: "reports",
        label: "Reports",
        activePaths: ["/reports"],
        items: [
          { label: "Student Reports", href: "/reports", icon: GraduationCap },
          { label: "Faculty Reports", href: "/reports", icon: Users },
          { label: "Attendance Audit", href: "/reports", icon: CalendarCheck },
          { label: "Results Audit", href: "/reports", icon: BarChart3 },
          { label: "Fee Collection Report", href: "/fees", icon: CreditCard },
          { label: "Placement Statistics", href: "/placements", icon: Briefcase },
        ],
      },
      {
        key: "system",
        label: "System",
        activePaths: ["/audit-logs", "/settings"],
        items: [
          { label: "Permissions Matrix", href: "/settings", icon: Lock },
          { label: "Security Audit Trail", href: "/audit-logs", icon: ScrollText },
          { label: "System Configuration", href: "/settings", icon: Settings },
        ],
      },
    ],
    helpItems: [
      { label: "Help Center", href: "/settings", icon: HelpCircle },
      { label: "Technical Support", href: "/settings", icon: MessageSquare },
      { label: "Security Policies", href: "/settings", icon: ShieldCheck },
    ],
    profileLabel: "Administrator Profile",
    profileItems: [
      { label: "My Profile", href: "/settings", icon: User },
      { label: "Account Settings", href: "/settings", icon: Settings },
      { label: "Security Credentials", href: "/settings", icon: Lock },
    ],
  },

  IT: {
    groups: [
      {
        key: "system",
        label: "System",
        activePaths: ["/audit-logs", "/settings"],
        items: [
          { label: "IT Dashboard", href: "/", icon: LayoutDashboard },
          { label: "Permissions", href: "/settings", icon: Lock },
          { label: "Audit Logs", href: "/audit-logs", icon: ScrollText },
          { label: "System Settings", href: "/settings", icon: Settings },
        ],
      },
      {
        key: "operations",
        label: "Operations",
        activePaths: ["/students", "/faculty", "/fees"],
        items: [
          { label: "Students", href: "/students", icon: GraduationCap },
          { label: "Faculty", href: "/faculty", icon: Users },
          { label: "Fees", href: "/fees", icon: CreditCard },
          { label: "Documents", href: "/documents", icon: FolderDown },
        ],
      },
      {
        key: "reports",
        label: "Reports",
        activePaths: ["/reports"],
        items: [
          { label: "System Reports", href: "/reports", icon: BarChart3 },
          { label: "Audit Trail", href: "/audit-logs", icon: ScrollText },
        ],
      },
    ],
    helpItems: [
      { label: "API Documentation", href: "/settings", icon: FolderOpen },
      { label: "Infrastructure Support", href: "/settings", icon: HelpCircle },
    ],
    profileLabel: "IT Dev Profile",
    profileItems: [
      { label: "My Profile", href: "/settings", icon: User },
      { label: "Account Settings", href: "/settings", icon: Settings },
    ],
  },
};

export default function Topbar({ onOpenMobileMenu }: { onOpenMobileMenu?: () => void }) {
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

  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMobileNav, setShowMobileNav] = useState(false);
  const [expandedMobileGroup, setExpandedMobileGroup] = useState<string | null>(null);
  const [unreadMsgCount, setUnreadMsgCount] = useState(0);

  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const profileTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleNavMouseEnter = (key: string) => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setActiveDropdown(key);
  };

  const handleNavMouseLeave = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    hoverTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 150);
  };

  const handleProfileMouseEnter = () => {
    if (profileTimeoutRef.current) {
      clearTimeout(profileTimeoutRef.current);
      profileTimeoutRef.current = null;
    }
    setShowProfileMenu(true);
  };

  const handleProfileMouseLeave = () => {
    if (profileTimeoutRef.current) {
      clearTimeout(profileTimeoutRef.current);
    }
    profileTimeoutRef.current = setTimeout(() => {
      setShowProfileMenu(false);
    }, 150);
  };

  useEffect(() => {
    setActiveDropdown(null);
    setShowMobileNav(false);
    setShowProfileMenu(false);
    setShowNotifications(false);
  }, [pathname]);

  useEffect(() => {
    if (showMobileNav) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [showMobileNav]);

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

  const navRef = useRef<HTMLDivElement>(null);
  const mobileNavRef = useRef<HTMLDivElement>(null);

  const portal = activePortal ?? "HOD";
  const config = NAV_CONFIG[portal];
  const { groups, helpItems, profileLabel, profileItems } = config;

  useEffect(() => {
    if (showMobileNav && !expandedMobileGroup) {
      const activeGrp = groups.find((g) => isGroupActive(g));
      setExpandedMobileGroup(activeGrp ? activeGrp.key : groups[0]?.key || null);
    }
  }, [showMobileNav, groups]);

  const isGroupActive = (group: NavGroup): boolean => {
    if (!group.activePaths) return false;
    return group.activePaths.some(
      (p) => pathname === p || (p !== "/" && pathname.startsWith(p))
    );
  };

  const isPathActive = (href: string): boolean =>
    pathname === href || (href !== "/" && pathname.startsWith(href));

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveDropdown(null);
        setShowProfileMenu(false);
        setShowNotifications(false);
        setShowMobileNav(false);
      }
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const initials =
    currentRole === "HOD" ? "RK"
    : currentRole === "Faculty" ? "PS"
    : currentRole === "Student" ? "SA"
    : "AD";

  const [showLogoMenu, setShowLogoMenu] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  return (
    <>
      <header className="sticky top-0 z-50 bg-surface border-b border-neutral-200 shadow-card px-3 sm:px-4 lg:px-6 h-12 flex items-center transition-all duration-150">
        <div className="w-full max-w-[1440px] mx-auto flex items-center justify-between gap-3">

          {/* ── LEFT: Brand Logo & Wordmark ── */}
          <div className="flex items-center gap-2.5 shrink-0 relative">
            <button
              onClick={() => setShowLogoMenu(!showLogoMenu)}
              className="flex items-center gap-2 group focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-1 rounded-[6px] p-0.5"
              title="CSE Nexus — NIT"
            >
              <div className="w-7 h-7 rounded-[6px] bg-brand-700 text-white flex items-center justify-center font-semibold text-xs shrink-0 tracking-tight">
                NIT
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold text-neutral-900 tracking-tight font-sans">CSE Nexus</span>
                <span className="text-[11px] font-medium text-brand-700 px-1.5 py-0.5 rounded-[6px] bg-brand-50 border border-brand-100 hidden sm:inline">
                  {portal}
                </span>
              </div>
            </button>

            {showLogoMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowLogoMenu(false)} />
                <div className="absolute left-0 top-full mt-1.5 w-56 bg-surface rounded-[10px] shadow-popover border border-neutral-200 py-1.5 z-50 text-xs animate-fade-in">
                  <div className="px-3 py-1.5 border-b border-neutral-200 mb-1">
                    <p className="font-semibold text-neutral-900">Navodaya Institute of Technology</p>
                    <p className="text-[11px] text-neutral-500">Dept. of Computer Science &amp; Engg.</p>
                  </div>
                  <button
                    onClick={() => { exitPortal(); setShowLogoMenu(false); }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900 transition font-medium"
                  >
                    <Home strokeWidth={1.5} className="w-3.5 h-3.5 text-neutral-400" />
                    <span>Select Workspace</span>
                  </button>
                  <Link
                    href="/login"
                    onClick={() => setShowLogoMenu(false)}
                    className="flex items-center gap-2 px-3 py-1.5 text-danger hover:bg-danger-bg transition font-medium"
                  >
                    <LogOut strokeWidth={1.5} className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </Link>
                </div>
              </>
            )}
          </div>

          {/* ── CENTER: Quick Module Navigation Dropdowns ── */}
          <nav ref={navRef} className="hidden lg:flex items-center gap-1 text-xs font-medium flex-1 justify-center">
            {groups.map((group) => {
              const isActive = isGroupActive(group);
              const isOpen = activeDropdown === group.key;
              return (
                <div
                  key={group.key}
                  className="relative"
                  onMouseEnter={() => handleNavMouseEnter(group.key)}
                  onMouseLeave={handleNavMouseLeave}
                >
                  <button
                    type="button"
                    onClick={() => setActiveDropdown(isOpen ? null : group.key)}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-xs font-medium transition-colors cursor-pointer select-none focus-visible:outline-none focus-ring border ${
                      isActive
                        ? "bg-brand-50 text-brand-700 border-brand-100 font-semibold"
                        : isOpen
                        ? "bg-surface-subtle text-neutral-900 border-neutral-200"
                        : "border-transparent text-neutral-600 hover:text-brand-700 hover:bg-brand-50"
                    }`}
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      strokeWidth={1.5}
                      className={`w-3 h-3 transition-transform duration-150 ${isOpen ? "rotate-180" : ""} ${isActive ? "text-brand-700" : "text-neutral-400"}`}
                    />
                  </button>

                  {isOpen && (
                    <div
                      className="absolute left-0 top-full pt-1 w-56 z-50 animate-fade-in"
                      onMouseEnter={() => handleNavMouseEnter(group.key)}
                      onMouseLeave={handleNavMouseLeave}
                    >
                      <div className="bg-surface rounded-[10px] shadow-popover border border-neutral-200 py-1 px-1">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const active = isPathActive(item.href);
                          return (
                            <Link
                              key={item.label}
                              href={item.href}
                              onClick={() => setActiveDropdown(null)}
                              className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-[6px] text-xs transition-colors border ${
                                active
                                  ? "bg-brand-50 text-brand-700 border-brand-100 font-semibold"
                                  : "border-transparent text-neutral-700 hover:text-neutral-900 hover:bg-surface-subtle font-normal"
                              }`}
                            >
                              <Icon
                                strokeWidth={1.5}
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  active ? "text-brand-700" : "text-neutral-400"
                                }`}
                              />
                              <span>{item.label}</span>
                              {active && (
                                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-600" />
                              )}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* ── RIGHT: Actions (Search, Messages, Notifications, Profile) ── */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Global Search Button */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="flex items-center gap-2 px-2.5 h-10 lg:h-8 rounded-[6px] border border-neutral-200 bg-surface-subtle hover:bg-surface hover:border-neutral-300 shadow-card text-neutral-500 hover:text-neutral-900 transition text-xs font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
              title="Global Search (Cmd+K)"
              aria-label="Global Search"
            >
              <Search strokeWidth={1.5} className="w-3.5 h-3.5 text-neutral-400" />
              <span className="hidden sm:inline">Search...</span>
              <kbd className="px-1 py-0.5 rounded-[4px] text-[10px] bg-surface border border-neutral-200 text-neutral-400 font-mono hidden sm:inline leading-none">
                ⌘K
              </kbd>
            </button>

            {/* Messages */}
            <Link
              href="/messages"
              className="relative w-10 h-10 lg:w-8 lg:h-8 rounded-[6px] border border-neutral-200 flex items-center justify-center text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
              title="Direct Messages"
              aria-label="Direct Messages"
            >
              <MessageSquare strokeWidth={1.5} className="w-3.5 h-3.5" />
              {unreadMsgCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] bg-danger-solid text-white rounded-full text-[9px] font-bold flex items-center justify-center ring-2 ring-surface px-0.5 tabular-nums">
                  {unreadMsgCount > 9 ? "9+" : unreadMsgCount}
                </span>
              )}
            </Link>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowProfileMenu(false);
                }}
                className="relative w-10 h-10 lg:w-8 lg:h-8 rounded-[6px] border border-neutral-200 flex items-center justify-center text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                title="Notifications"
                aria-label="Notifications"
              >
                <Bell strokeWidth={1.5} className="w-3.5 h-3.5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] bg-danger-solid text-white rounded-full text-[9px] font-bold flex items-center justify-center ring-2 ring-surface px-0.5 tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                  <div className="absolute right-0 mt-1.5 w-72 p-2 bg-surface rounded-[10px] shadow-popover border border-neutral-200 z-50 animate-fade-in text-xs">
                    <div className="flex items-center justify-between pb-1.5 border-b border-neutral-200 mb-1.5 px-1">
                      <span className="font-semibold text-neutral-800">Notifications</span>
                      <button
                        onClick={markNotificationsAsRead}
                        className="text-[11px] text-neutral-600 font-medium hover:text-neutral-900 flex items-center gap-1"
                      >
                        <CheckCheck strokeWidth={1.5} className="w-3 h-3" />
                        Mark all read
                      </button>
                    </div>
                    <div className="space-y-1 max-h-60 overflow-y-auto">
                      {notifications.map((n) => (
                        <div key={n.id} className="p-2 rounded-[6px] bg-surface-subtle border border-neutral-200">
                          <p className="font-medium text-neutral-800 text-xs">{n.title}</p>
                          <p className="text-[11px] text-neutral-500 mt-0.5">{n.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Profile Dropdown */}
            <div
              className="relative"
              onMouseEnter={handleProfileMouseEnter}
              onMouseLeave={handleProfileMouseLeave}
            >
              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu(!showProfileMenu);
                  setShowNotifications(false);
                }}
                className="flex items-center gap-1.5 h-10 lg:h-8 px-2 rounded-[6px] border border-neutral-200 hover:bg-neutral-50 transition group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                title={profileLabel}
                aria-label={profileLabel}
              >
                <span className="w-5 h-5 rounded-[6px] bg-brand-100 text-brand-800 border border-brand-200 font-semibold text-[10px] flex items-center justify-center">
                  {initials}
                </span>
                <span className="hidden xl:inline text-xs font-medium text-neutral-700 max-w-[90px] truncate">
                  {currentUser.name.split(" ")[0]}
                </span>
                <ChevronDown strokeWidth={1.5} className={`w-3 h-3 text-neutral-400 transition-transform duration-150 ${showProfileMenu ? "rotate-180" : ""}`} />
              </button>

              {showProfileMenu && (
                <div
                  className="absolute right-0 top-full pt-1 w-56 z-50 animate-fade-in text-xs"
                  onMouseEnter={handleProfileMouseEnter}
                  onMouseLeave={handleProfileMouseLeave}
                >
                  <div className="p-1 bg-surface rounded-[10px] shadow-popover border border-neutral-200">
                    <div className="p-2.5 border-b border-neutral-200 mb-1">
                      <p className="font-semibold text-neutral-900 truncate">{currentUser.name}</p>
                      <p className="text-[11px] text-neutral-500 truncate">{currentUser.designation}</p>
                    </div>

                    <div className="space-y-0.5 mb-1">
                      {profileItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.label}
                            href={item.href}
                            onClick={() => setShowProfileMenu(false)}
                            className="flex items-center gap-2 px-2.5 py-1.5 rounded-[6px] text-neutral-700 hover:bg-neutral-100 font-normal transition"
                          >
                            <Icon strokeWidth={1.5} className="w-3.5 h-3.5 text-neutral-400" />
                            <span>{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>

                    {/* Dark Mode Toggle */}
                    <div className="py-1 border-t border-neutral-200 mb-1">
                      <button
                        onClick={() => {
                          document.documentElement.classList.toggle("dark");
                          setIsDark(document.documentElement.classList.contains("dark"));
                        }}
                        className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-[6px] text-neutral-700 hover:bg-neutral-100 font-normal transition text-left"
                      >
                        <div className="flex items-center gap-2">
                          {isDark ? (
                            <Sun strokeWidth={1.5} className="w-3.5 h-3.5 text-warning" />
                          ) : (
                            <Moon strokeWidth={1.5} className="w-3.5 h-3.5 text-neutral-400" />
                          )}
                          <span>{isDark ? "Light Theme" : "Dark Theme"}</span>
                        </div>
                        <span className="text-[10px] text-neutral-400 font-mono uppercase">{isDark ? "Dark" : "Light"}</span>
                      </button>
                    </div>

                    <div className="pt-1 border-t border-neutral-200">
                      <button
                        onClick={() => { exitPortal(); setShowProfileMenu(false); }}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-[6px] text-neutral-700 hover:bg-neutral-100 font-normal transition text-left"
                      >
                        <Home strokeWidth={1.5} className="w-3.5 h-3.5 text-neutral-400" />
                        <span>Switch Workspace</span>
                      </button>
                      <Link
                        href="/login"
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-[6px] text-danger hover:bg-danger-bg font-medium transition"
                      >
                        <LogOut strokeWidth={1.5} className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Sidebar Trigger */}
            <button
              onClick={() => onOpenMobileMenu ? onOpenMobileMenu() : setShowMobileNav(!showMobileNav)}
              className="lg:hidden w-10 h-10 rounded-[6px] border border-neutral-200 flex items-center justify-center text-neutral-600 hover:bg-neutral-50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
              title="Toggle Menu"
              aria-label="Toggle Menu"
            >
              <Menu strokeWidth={1.5} className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
