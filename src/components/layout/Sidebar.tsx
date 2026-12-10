"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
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
  Settings,
  LogOut,
  Clock,
  UserCheck,
  CreditCard,
  UserPlus,
  ScrollText,
  Building2,
  ShieldCheck,
  User,
  MessageSquare,
  Receipt,
  ClipboardList,
  FilePenLine,
  Wallet,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Avatar } from "@/components/ui/Avatar";

interface SidebarProps {
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
}

export default function Sidebar({ mobileOpen = false, setMobileOpen }: SidebarProps) {
  const pathname = usePathname();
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

  const getNavigationSections = () => {
    const portal = activePortal || (currentRole === "Student" ? "Student" : currentRole === "Faculty" ? "Faculty" : currentRole === "Super Admin" ? "Administration" : "HOD");

    const msgBadge = unreadMsgCount > 0 ? (unreadMsgCount > 9 ? "9+" : String(unreadMsgCount)) : undefined;

    if (portal === "Student") {
      return [
        {
          title: "Academic Portal",
          items: [
            { name: "Dashboard", href: "/", icon: LayoutDashboard },
            { name: "My Profile", href: "/settings", icon: User },
            { name: "Messages", href: "/messages", icon: MessageSquare, badge: msgBadge },
            { name: "My Subjects", href: "/subjects", icon: BookOpen }, // actionable counts only (subjects count removed)
            { name: "Timetable", href: "/timetable", icon: CalendarDays },
            { name: "Attendance", href: "/attendance", icon: CalendarCheck }, // percentage badge removed
            { name: "Assignments", href: "/assignments", icon: ClipboardList, badge: "2" }, // actionable due count
            { name: "Study Materials", href: "/notes", icon: BookOpen },
            { name: "Examinations", href: "/exams", icon: FilePenLine },
            { name: "Results & Grades", href: "/results", icon: BarChart3 },
            { name: "Fees & Payments", href: "/fees", icon: Wallet, badge: "1" }, // actionable due count
          ],
        },
        {
          title: "Campus & Career",
          items: [
            { name: "Leave Requests", href: "/leaves", icon: CalendarOff },
            { name: "Capstone Projects", href: "/projects", icon: BookOpen },
            { name: "Placements", href: "/placements", icon: Briefcase },
            { name: "Circulars & Notices", href: "/notices", icon: BellRing },
            { name: "Department Events", href: "/events", icon: Calendar },
            { name: "Digital Documents", href: "/documents", icon: FileText },
            { name: "Account Settings", href: "/settings", icon: Settings },
          ],
        },
      ];
    }

    if (portal === "Faculty") {
      return [
        {
          title: "Teaching Workspace",
          items: [
            { name: "Dashboard", href: "/", icon: LayoutDashboard },
            { name: "My Profile", href: "/settings", icon: User },
            { name: "Messages", href: "/messages", icon: MessageSquare, badge: msgBadge },
            { name: "My Classes", href: "/timetable", icon: CalendarDays },
            { name: "Attendance Register", href: "/attendance", icon: CalendarCheck },
            { name: "Enrolled Students", href: "/students", icon: GraduationCap },
            { name: "Assigned Subjects", href: "/subjects", icon: BookOpen },
            { name: "Assignments Queue", href: "/assignments", icon: ClipboardList, badge: "14" },
            { name: "Course Materials", href: "/notes", icon: BookOpen },
            { name: "CIE & Marks Entry", href: "/exams", icon: FilePenLine },
          ],
        },
        {
          title: "Faculty Operations",
          items: [
            { name: "Salary & Payslips", href: "/salary", icon: CreditCard },
            { name: "Leave Applications", href: "/leaves", icon: CalendarOff, badge: "1" },
            { name: "Teaching Workload", href: "/workload", icon: Clock },
            { name: "Student Mentoring", href: "/mentoring", icon: UserCheck, badge: "4" },
            { name: "Student Projects", href: "/projects", icon: BookOpen },
            { name: "Notices & Circulars", href: "/notices", icon: BellRing },
            { name: "Events & FDP", href: "/events", icon: Calendar },
            { name: "Department Reports", href: "/reports", icon: BarChart3 },
            { name: "Settings", href: "/settings", icon: Settings },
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
            { name: "Messages", href: "/messages", icon: MessageSquare, badge: msgBadge },
            { name: "Student Registry", href: "/students", icon: GraduationCap },
            { name: "Faculty Registry", href: "/faculty", icon: Users },
            { name: "Departments", href: "/reports", icon: Building2 },
            { name: "Curriculum Setup", href: "/subjects", icon: BookOpen },
            { name: "Central Attendance", href: "/attendance", icon: CalendarCheck },
            { name: "Exams Administration", href: "/exams", icon: FilePenLine },
          ],
        },
        {
          title: "Campus Operations",
          items: [
            { name: "Payroll & Salaries", href: "/salary", icon: CreditCard },
            { name: "Fee Management", href: "/fees", icon: Wallet, badge: "5" },
            { name: "B.Tech Admissions", href: "/admissions", icon: UserPlus, badge: "4" },
            { name: "Institutional Documents", href: "/documents", icon: FolderDown },
            { name: "Notices & Circulars", href: "/notices", icon: BellRing },
            { name: "College Events", href: "/events", icon: Calendar },
            { name: "Users & Roles", href: "/settings", icon: ShieldCheck },
            { name: "Accreditation Reports", href: "/reports", icon: BarChart3 },
            { name: "Audit Trail", href: "/audit-logs", icon: ScrollText },
            { name: "System Settings", href: "/settings", icon: Settings },
          ],
        },
      ];
    }

    // Default: HOD Portal
    return [
      {
        title: "Department Core",
        items: [
          { name: "HOD Dashboard", href: "/", icon: LayoutDashboard },
          { name: "Messages", href: "/messages", icon: MessageSquare, badge: msgBadge },
          { name: "Faculty Registry", href: "/faculty", icon: Users },
          { name: "Student Directory", href: "/students", icon: GraduationCap },
          { name: "Attendance Monitor", href: "/attendance", icon: CalendarCheck, badge: "4" },
          { name: "Timetable Matrix", href: "/timetable", icon: CalendarDays },
          { name: "Curriculum & Courses", href: "/subjects", icon: BookOpen },
        ],
      },
      {
        title: "Academics & Evaluation",
        items: [
          { name: "Examinations & CIE", href: "/exams", icon: FilePenLine },
          { name: "Semester Results", href: "/results", icon: BarChart3 },
          { name: "Assignments Ledger", href: "/assignments", icon: ClipboardList, badge: "3" },
          { name: "Faculty Workload", href: "/workload", icon: Clock },
          { name: "Student Mentoring", href: "/mentoring", icon: UserCheck },
          { name: "Study Repository", href: "/notes", icon: BookOpen },
        ],
      },
      {
        title: "Leadership & Operations",
        items: [
          { name: "Faculty Payroll", href: "/salary", icon: CreditCard },
          { name: "Fee Clearance", href: "/fees", icon: Wallet, badge: "6" },
          { name: "Leave Approvals", href: "/leaves", icon: CalendarOff, badge: "5" },
          { name: "Department Notices", href: "/notices", icon: BellRing },
          { name: "Events & Workshops", href: "/events", icon: Calendar },
          { name: "Capstone Projects", href: "/projects", icon: BookOpen },
          { name: "Placement Drives", href: "/placements", icon: Briefcase },
          { name: "NBA / NAAC Reports", href: "/reports", icon: BarChart3 },
          { name: "Security Audit Trail", href: "/audit-logs", icon: ScrollText },
          { name: "Settings", href: "/settings", icon: Settings },
        ],
      },
    ];
  };

  const navigationSections = getNavigationSections();

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileOpen && setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed top-12 bottom-0 left-0 z-40 flex flex-col w-64 bg-surface-subtle border-r border-neutral-200 transition-transform duration-150 ease-out lg:translate-x-0 ${
          mobileOpen ? "translate-x-0 shadow-modal" : "-translate-x-full"
        }`}
      >
        {/* Department Badge Strip */}
        <div className="px-3.5 py-2.5 border-b border-neutral-200 bg-surface flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-success-solid shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-neutral-900 truncate">Odd Sem 2026-27</p>
              <p className="text-[11px] text-neutral-500 truncate">Computer Science &amp; Engg.</p>
            </div>
          </div>
          {activePortal && (
            <button
              onClick={exitPortal}
              className="text-[11px] font-medium text-neutral-700 hover:text-neutral-900 px-2.5 py-2 lg:px-2 lg:py-0.5 min-h-[36px] lg:min-h-0 rounded-[6px] border border-neutral-200 bg-surface hover:bg-neutral-100 transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
              title="Switch Workspace Portal"
            >
              Switch
            </button>
          )}
        </div>

        {/* Navigation List */}
        <div className="flex-1 px-2.5 py-3 overflow-y-auto space-y-4">
          {navigationSections.map((section) => (
            <div key={section.title} className="space-y-0.5">
              <p className="px-2.5 pb-1 text-[11px] font-semibold tracking-[0.06em] text-neutral-500 uppercase">
                {section.title}
              </p>
              <nav className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileOpen && setMobileOpen(false)}
                      className={`flex items-center justify-between px-2.5 py-2.5 lg:py-1.5 min-h-[42px] lg:min-h-0 text-xs rounded-[6px] transition-all duration-150 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${
                        isActive
                          ? "bg-surface text-brand-700 border border-brand-200 border-l-[3px] border-l-brand-600 font-semibold shadow-card pl-2"
                          : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 border border-transparent border-l-[3px] border-l-transparent pl-2 font-normal"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <Icon
                          strokeWidth={1.5}
                          className={`w-[17px] h-[17px] shrink-0 ${
                            isActive ? "text-brand-700" : "text-neutral-500 group-hover:text-neutral-800"
                          }`}
                        />
                        <span className="truncate">{item.name}</span>
                      </div>
                      {item.badge && (
                        <span className="text-[11px] px-1.5 py-0.5 rounded-[6px] font-mono tabular-nums bg-neutral-100 text-neutral-600 border border-neutral-200 leading-none">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* User Card & Sign Out */}
        <div className="p-2.5 border-t border-neutral-200 bg-surface-subtle">
          <div className="flex items-center gap-2.5 p-2 rounded-[8px] bg-surface border border-neutral-200 shadow-card mb-2">
            <Avatar src={currentUser.avatar} name={currentUser.name} size="md" tone="brand" shape="control" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-neutral-900 truncate">{currentUser.name}</p>
              <p className="text-[11px] text-neutral-500 truncate">{currentUser.designation}</p>
            </div>
            <span className="text-[10px] font-medium text-brand-700 px-1.5 py-0.5 rounded-[6px] bg-brand-50 border border-brand-200 shrink-0 whitespace-nowrap">
              {activePortal || currentRole}
            </span>
          </div>
          <Link
            href="/login"
            className="flex items-center gap-2 px-2.5 py-2.5 lg:py-1.5 min-h-[42px] lg:min-h-0 text-xs text-neutral-600 rounded-[6px] hover:bg-neutral-100 hover:text-neutral-900 transition-colors duration-150 w-full font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
          >
            <LogOut strokeWidth={1.5} className="w-4 h-4 text-neutral-500" />
            <span>Sign Out / Switch</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
