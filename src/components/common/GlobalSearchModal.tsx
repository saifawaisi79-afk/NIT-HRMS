"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Search,
  X,
  Users,
  GraduationCap,
  BookOpen,
  BellRing,
  ArrowRight,
  Compass,
  Zap,
  Moon,
  Sun,
  Home,
  Palette,
  Keyboard,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Avatar } from "@/components/ui/Avatar";
import {
  MODAL_BACKDROP_VARIANTS,
  MODAL_PANEL_VARIANTS,
} from "@/lib/motion";

interface PaletteItem {
  id: string;
  group: string;
  label: string;
  subtitle?: string;
  href?: string;
  onSelect?: () => void;
  icon: React.ReactNode;
  shortcut?: string;
}

const ALL_PAGES: Array<{ name: string; href: string; roles: string[]; keywords: string }> = [
  { name: "Dashboard", href: "/", roles: ["Student", "Faculty", "HOD", "Administration", "IT"], keywords: "home overview" },
  { name: "Departments Master", href: "/masters/departments", roles: ["Administration"], keywords: "departments hod assign" },
  { name: "Academic Years Master", href: "/masters/academic-years", roles: ["Administration"], keywords: "sessions odd even" },
  { name: "Sections & Assignments", href: "/masters/sections", roles: ["Administration", "HOD"], keywords: "sections classes faculty assign" },
  { name: "Onboard HODs", href: "/onboarding/hods", roles: ["Administration"], keywords: "create hod credentials" },
  { name: "Onboard Faculty", href: "/onboarding/faculty", roles: ["HOD"], keywords: "create faculty credentials" },
  { name: "Onboard Students", href: "/onboarding/students", roles: ["Faculty"], keywords: "create student usn credentials" },
  { name: "Subjects & Curriculum", href: "/subjects", roles: ["Student", "Faculty", "HOD", "Administration"], keywords: "courses syllabus" },
  { name: "Attendance", href: "/attendance", roles: ["Student", "Faculty", "HOD", "Administration"], keywords: "presence cutoff heatmap" },
  { name: "Timetable", href: "/timetable", roles: ["Student", "Faculty", "HOD", "Administration"], keywords: "schedule calendar classes" },
  { name: "Assignments", href: "/assignments", roles: ["Student", "Faculty", "HOD"], keywords: "homework submissions" },
  { name: "Study Materials", href: "/notes", roles: ["Student", "Faculty", "HOD"], keywords: "notes pdf slides" },
  { name: "Examinations", href: "/exams", roles: ["Student", "Faculty", "HOD", "Administration"], keywords: "cie hall ticket marks" },
  { name: "Results & Grades", href: "/results", roles: ["Student", "HOD", "Administration"], keywords: "sgpa cgpa transcript" },
  { name: "Fees & Payments", href: "/fees", roles: ["Student", "HOD", "Administration"], keywords: "tuition dues receipt" },
  { name: "Leave Requests", href: "/leaves", roles: ["Student", "Faculty", "HOD", "Administration"], keywords: "medical on duty od" },
  { name: "Student Directory", href: "/students", roles: ["HOD", "Administration", "IT"], keywords: "usn roster id card" },
  { name: "Faculty Registry", href: "/faculty", roles: ["Faculty", "HOD", "Administration", "IT"], keywords: "professors staff" },
  { name: "Payroll & Salaries", href: "/salary", roles: ["Faculty", "HOD", "Administration", "IT"], keywords: "payslip neft ctc" },
  { name: "Placements", href: "/placements", roles: ["Student", "HOD", "Administration"], keywords: "jobs drives companies" },
  { name: "Capstone Projects", href: "/projects", roles: ["Student", "Faculty", "HOD", "Administration"], keywords: "major research" },
  { name: "Circulars & Notices", href: "/notices", roles: ["Student", "Faculty", "HOD", "Administration"], keywords: "announcements" },
  { name: "Messages", href: "/messages", roles: ["Student", "Faculty", "HOD", "Administration", "IT"], keywords: "chat inbox" },
  { name: "Profile & Settings", href: "/settings", roles: ["Student", "Faculty", "HOD", "Administration", "IT"], keywords: "account preferences theme" },
];

export default function GlobalSearchModal({
  onOpenShortcuts,
}: {
  onOpenShortcuts?: () => void;
}) {
  const router = useRouter();
  const {
    activePortal,
    isSearchOpen,
    setIsSearchOpen,
    facultyList,
    studentList,
    subjects,
    notices,
    signOut,
  } = useDepartment();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const portal = activePortal || "Student";

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const list: PaletteItem[] = [];

    // 1. Allowed Pages
    ALL_PAGES.filter((p) => p.roles.includes(portal))
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.keywords.toLowerCase().includes(q)
      )
      .slice(0, q ? 5 : 4)
      .forEach((p) => {
        list.push({
          id: `page-${p.href}`,
          group: "Pages",
          label: p.name,
          subtitle: p.href,
          href: p.href,
          icon: <Compass className="w-4 h-4 text-brand-700" strokeWidth={1.6} />,
        });
      });

    // 2. Subjects (navigates to /subjects/[code]!)
    subjects
      .filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q) ||
          s.facultyName.toLowerCase().includes(q)
      )
      .slice(0, q ? 4 : 3)
      .forEach((s) => {
        list.push({
          id: `sub-${s.code}`,
          group: "Subjects",
          label: `${s.code}: ${s.name}`,
          subtitle: `Sem ${s.semester} • ${s.facultyName}`,
          href: `/subjects/${s.code}`,
          icon: <BookOpen className="w-4 h-4 text-accent-600" strokeWidth={1.6} />,
        });
      });

    // 3. People (if queried & role permitted)
    if (q) {
      if (["Faculty", "HOD", "Administration", "IT"].includes(portal)) {
        facultyList
          .filter(
            (f) =>
              f.name.toLowerCase().includes(q) ||
              f.designation.toLowerCase().includes(q)
          )
          .slice(0, 3)
          .forEach((f) => {
            list.push({
              id: `fac-${f.id}`,
              group: "Faculty",
              label: f.name,
              subtitle: `${f.designation} • ${f.officeRoom}`,
              href: "/faculty",
              icon: <Avatar src={f.avatar} name={f.name} size="xs" shape="control" />,
            });
          });
      }

      if (["HOD", "Administration", "IT"].includes(portal)) {
        studentList
          .filter(
            (s) =>
              s.name.toLowerCase().includes(q) ||
              s.usn.toLowerCase().includes(q)
          )
          .slice(0, 3)
          .forEach((s) => {
            list.push({
              id: `stu-${s.id}`,
              group: "Students",
              label: s.name,
              subtitle: `${s.usn} • Sem ${s.semester} (${s.section})`,
              href: "/students",
              icon: <GraduationCap className="w-4 h-4 text-neutral-500" strokeWidth={1.6} />,
            });
          });
      }

      notices
        .filter((n) => n.title.toLowerCase().includes(q))
        .slice(0, 2)
        .forEach((n) => {
          list.push({
            id: `notice-${n.id}`,
            group: "Notices",
            label: n.title,
            subtitle: `${n.category} • ${n.publishedDate}`,
            href: "/notices",
            icon: <BellRing className="w-4 h-4 text-warning" strokeWidth={1.6} />,
          });
        });
    }

    // 4. Quick Actions
    const isDarkNow =
      typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark");
    const quickActions: PaletteItem[] = [
      {
        id: "act-theme",
        group: "Quick Actions",
        label: isDarkNow ? "Switch to Light Mode" : "Switch to Dark Mode",
        subtitle: "Toggle global interface color theme",
        icon: isDarkNow ? (
          <Sun className="w-4 h-4 text-accent-600" />
        ) : (
          <Moon className="w-4 h-4 text-neutral-600" />
        ),
        onSelect: () => {
          const next = !document.documentElement.classList.contains("dark");
          document.documentElement.classList.toggle("dark", next);
          try {
            localStorage.setItem("csex-theme", next ? "dark" : "light");
          } catch {}
        },
      },
      {
        id: "act-signout",
        group: "Quick Actions",
        label: "Sign Out of Workspace",
        subtitle: "End your active session",
        icon: <Home className="w-4 h-4 text-neutral-600" />,
        onSelect: () => {
          void signOut();
        },
      },
    ];

    if (onOpenShortcuts) {
      quickActions.push({
        id: "act-keys",
        group: "Quick Actions",
        label: "Show Keyboard Shortcuts",
        subtitle: "View navigation chords and fast-path keys",
        shortcut: "?",
        icon: <Keyboard className="w-4 h-4 text-neutral-600" />,
        onSelect: () => onOpenShortcuts(),
      });
    }

    quickActions
      .filter((a) => !q || a.label.toLowerCase().includes(q) || a.subtitle?.toLowerCase().includes(q))
      .forEach((a) => list.push(a));

    return list;
  }, [query, portal, subjects, facultyList, studentList, notices, signOut, onOpenShortcuts]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, isSearchOpen]);

  const executeItem = (item: PaletteItem) => {
    setIsSearchOpen(false);
    setQuery("");
    if (item.onSelect) {
      item.onSelect();
    } else if (item.href) {
      router.push(item.href);
    }
  };

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (items.length ? (i + 1) % items.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
      } else if (e.key === "Enter" && items[activeIndex]) {
        e.preventDefault();
        executeItem(items[activeIndex]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSearchOpen, items, activeIndex]);

  const prefersReduced = useReducedMotion();
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isSearchOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      return () => {
        previousFocusRef.current?.focus?.();
      };
    }
  }, [isSearchOpen]);

  // Group items preserving index order
  const groups = Array.from(new Set(items.map((i) => i.group)));

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Command Palette"
          initial={prefersReduced ? false : "hidden"}
          animate="visible"
          exit={prefersReduced ? undefined : "exit"}
          variants={MODAL_BACKDROP_VARIANTS}
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-20 p-4 bg-black/50 backdrop-blur-[2px]"
        >
          <div className="fixed inset-0" onClick={() => setIsSearchOpen(false)} />
          <motion.div
            variants={prefersReduced ? undefined : MODAL_PANEL_VARIANTS}
            className="relative w-full max-w-2xl bg-surface rounded-[18px] shadow-modal border border-neutral-200 overflow-hidden z-10"
          >
        {/* Search Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-border-subtle bg-surface">
          <Search strokeWidth={1.6} className="w-4 h-4 text-brand-700 mr-3 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, courses (CS501), faculty, students, or actions..."
            className="w-full text-[13px] text-neutral-900 placeholder:text-neutral-400 bg-transparent border-none outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="p-1 text-neutral-400 hover:text-neutral-700 rounded-[6px] mr-1"
            >
              <X strokeWidth={1.6} className="w-4 h-4" />
            </button>
          )}
          <kbd className="px-1.5 py-0.5 text-[10px] font-medium text-neutral-500 bg-surface-sunken rounded-[4px] font-mono">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto p-2.5 space-y-3">
          {items.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-serif text-base text-neutral-900">No matches for &ldquo;{query}&rdquo;</p>
              <p className="text-xs text-neutral-500 mt-1">
                Try searching by subject code (CS501), page name, or USN.
              </p>
            </div>
          ) : (
            groups.map((group) => (
              <div key={group} className="space-y-1">
                <p className="px-2.5 overline-label">{group}</p>
                {items
                  .map((item, idx) => ({ item, idx }))
                  .filter(({ item }) => item.group === group)
                  .map(({ item, idx }) => {
                    const isHighlighted = idx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => executeItem(item)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-[8px] text-left transition-colors ${
                          isHighlighted
                            ? "bg-brand-50 text-brand-900"
                            : "hover:bg-row-hover text-neutral-800"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="shrink-0 flex items-center justify-center w-6 h-6">
                            {item.icon}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-medium truncate">{item.label}</p>
                            {item.subtitle && (
                              <p className="text-[11px] text-neutral-500 truncate">{item.subtitle}</p>
                            )}
                          </div>
                        </div>

                        {item.shortcut ? (
                          <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-surface border border-neutral-200 rounded-[4px] text-neutral-500">
                            {item.shortcut}
                          </kbd>
                        ) : (
                          <ArrowRight
                            strokeWidth={1.6}
                            className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                              isHighlighted ? "text-brand-700 opacity-100" : "text-neutral-300 opacity-0"
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-surface-subtle border-t border-border-subtle flex items-center justify-between text-[11px] text-neutral-500">
          <span className="flex items-center gap-2">
            <Zap className="w-3 h-3 text-brand-700" />
            Use ↑↓ arrows and Enter to navigate
          </span>
          <span className="font-mono">⌘K • Press ? for chords</span>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
