"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  GraduationCap,
  UserCheck,
  Shield,
  CreditCard,
  ArrowRight,
  Terminal,
  Sun,
  Moon,
  Palette,
  Bell,
} from "lucide-react";
import { useDepartment, PortalType } from "@/context/DepartmentContext";
import { StatusDot } from "@/components/ui/StatusDot";
import { MOTION_DISTANCES, MOTION_SPRINGS, MOTION_TRANSITIONS } from "@/lib/motion";

const announcements = [
  "Semester VI examination timetable & CIE-1 schedules published for all sections",
  "Convocation registration remains open until 30 Sep 2026 via Student Portal",
  "Faculty teaching workload & AICTE compliance review window open through 20 Oct 2026",
  "Odd Semester Fee Installment 2 reconciliation updated in Accounts Ledger",
];

const pillars = [
  {
    index: "01",
    title: "Live Attendance & Cutoff Math",
    desc: "16-week session tracking with real-time per-subject skip/recovery projections against the 75% AICTE mandate.",
  },
  {
    index: "02",
    title: "Integrated Academic Ledger",
    desc: "Timetables, CIE internal marks, lab evaluations, study repositories, and print-ready transcripts unified per subject.",
  },
  {
    index: "03",
    title: "Institutional Governance",
    desc: "Role-isolated operations for faculty payroll, B.Tech admissions, fee receipts, and audit trails.",
  },
];

export default function PortalSelector() {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const { selectPortal, showToast } = useDepartment();

  const [tickerIdx, setTickerIdx] = useState(0);
  const [enteringPortal, setEnteringPortal] = useState<PortalType | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [statusTime, setStatusTime] = useState("10:00");

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
    const now = new Date();
    setStatusTime(now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }));
    const tick = setInterval(() => {
      setStatusTime(
        new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
      );
    }, 60000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setTickerIdx((i) => (i + 1) % announcements.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const toggleTheme = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    setIsDark(next);
    try {
      localStorage.setItem("csex-theme", next ? "dark" : "light");
    } catch { }
  };

  const handleSelect = (portalId: PortalType, portalName: string) => {
    setEnteringPortal(portalId);
    selectPortal(portalId);
    showToast(`${portalName} Ready`, `Entered ${portalName} workspace.`, "success");
    router.push("/");
  };

  const portals = [
    {
      id: "Student" as PortalType,
      name: "Student Portal",
      meta: "Saif Awaisi · 1NT23CS042 · Sem V",
      description: "Attendance calculator, timetable, assignments, grades & fee dues",
      icon: GraduationCap,
    },
    {
      id: "Faculty" as PortalType,
      name: "Faculty Portal",
      meta: "Dr. Priya Sharma · Assoc. Professor",
      description: "Fast attendance marking, CIE evaluation, mentoring & payslips",
      icon: UserCheck,
    },
    {
      id: "HOD" as PortalType,
      name: "HOD Portal",
      meta: "Dr. Ramesh Kumar · Dept. Head",
      description: "Department approvals, workload matrix, cohort attendance & NAAC reports",
      icon: Shield,
    },
    {
      id: "Administration" as PortalType,
      name: "Administration Portal",
      meta: "Dean Office & Registrar",
      description: "Student enrollment, B.Tech admissions, payroll NEFT batches & fee ledger",
      icon: CreditCard,
    },
  ];

  return (
    <div className="min-h-screen bg-page text-neutral-900 relative overflow-hidden hero-mesh hero-grain flex flex-col justify-between">
      {/* Top Institutional Bar */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 pt-5 pb-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-[8px] bg-brand-cta text-white flex items-center justify-center font-serif font-semibold text-base shadow-card">
            N
          </div>
          <div>
            <p className="text-sm font-semibold text-neutral-900 tracking-tight">CSE Nexus</p>
            <p className="text-[11px] text-neutral-500">
              Navodaya Institute of Technology, Raichur
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <StatusDot label="All Services Operational" variant="success" className="hidden sm:inline-flex" />
          <Link
            href="/design"
            className="hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-[6px] bg-surface shadow-card text-xs font-medium text-neutral-700 hover:text-brand-700 transition-colors"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Design System</span>
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="w-9 h-9 rounded-[6px] bg-surface shadow-card flex items-center justify-center text-neutral-600 hover:text-neutral-900 transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4 text-accent-600" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Subtle Campus Bulletin Strip */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 my-2">
        <div className="rounded-[10px] bg-surface/80 backdrop-blur-sm px-3.5 py-2 shadow-card flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <Bell className="w-3.5 h-3.5 text-brand-700 shrink-0" strokeWidth={1.75} />
            <span className="font-mono text-[10px] uppercase tracking-wider text-brand-700 font-semibold shrink-0">
              Bulletin
            </span>
            <span className="text-neutral-300 shrink-0">|</span>
            <div className="flex-1 min-w-0 overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={tickerIdx}
                  initial={prefersReduced ? false : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -5 }}
                  transition={MOTION_TRANSITIONS.fastEnter}
                  className="text-neutral-700 truncate"
                >
                  {announcements[tickerIdx]}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
          <span className="font-mono text-[11px] text-neutral-400 tabular-nums shrink-0">
            0{tickerIdx + 1}/0{announcements.length}
          </span>
        </div>
      </div>

      {/* Main Split Editorial Entrance */}
      <section className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 py-6 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center flex-1">
        {/* Left: Editorial Copy & Typographic Metrics */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.08em] text-accent-700">
            <span className="w-5 h-[1.5px] bg-accent-500" />
            <span>Department of Computer Science &amp; Engineering</span>
          </div>

          <h1 className="hero-title text-neutral-900">
            Academic operations,{" "}
            <span className="italic text-brand-700">calmly structured</span> for campus.
          </h1>

          <p className="text-sm sm:text-[15px] text-neutral-600 leading-relaxed max-w-lg">
            One institutional workspace uniting student attendance projections, faculty schedules,
            internal assessments, leave workflows, and fee governance—crafted for desktop clarity
            and everyday phone access.
          </p>

          {/* Architectural Typographic Rule Strip (no repeated stat boxes) */}
          <div className="border-y border-border-subtle py-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="font-serif text-2xl font-medium text-neutral-900 tabular-nums">5</p>
              <p className="text-[11px] text-neutral-500 mt-0.5">Role Portals</p>
            </div>
            <div>
              <p className="font-serif text-2xl font-medium text-neutral-900 tabular-nums">26</p>
              <p className="text-[11px] text-neutral-500 mt-0.5">Academic Modules</p>
            </div>
            <div>
              <p className="font-serif text-2xl font-medium text-neutral-900 tabular-nums">75.0%</p>
              <p className="text-[11px] text-neutral-500 mt-0.5">AICTE Benchmark</p>
            </div>
            <div>
              <p className="font-serif text-2xl font-medium text-neutral-900 tabular-nums">24/7</p>
              <p className="text-[11px] text-neutral-500 mt-0.5">Ledger Access</p>
            </div>
          </div>

          {/* 3 Clean Editorial Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            {pillars.map((p) => (
              <div key={p.index} className="space-y-1">
                <span className="font-mono text-[11px] text-brand-700 font-semibold">{p.index}</span>
                <h3 className="text-xs font-semibold text-neutral-900">{p.title}</h3>
                <p className="text-[11px] text-neutral-500 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Elevated Portal Launcher */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="w-full max-w-[500px] rounded-[18px] bg-surface shadow-bento border border-border-subtle p-5 sm:p-7 space-y-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-border-subtle">
              <div>
                <span className="overline-label">Workspace Access</span>
                <h2 className="font-serif text-2xl font-medium text-neutral-900 mt-0.5">
                  Select Portal
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Choose an active role context for Academic Year 2026–27
                </p>
              </div>
              <span className="font-mono text-[11px] text-brand-700 bg-brand-50 px-2 py-1 rounded-[5px]">
                Direct Entry
              </span>
            </div>

            <div className="space-y-2">
              {portals.map((portal) => {
                const Icon = portal.icon;
                const isEntering = enteringPortal === portal.id;
                return (
                  <motion.button
                    key={portal.id}
                    type="button"
                    whileHover={prefersReduced ? undefined : { y: -1.5 }}
                    whileTap={prefersReduced ? undefined : { scale: MOTION_DISTANCES.pressScale }}
                    transition={MOTION_SPRINGS.snappy}
                    onClick={() => handleSelect(portal.id, portal.name)}
                    className={`w-full text-left p-3.5 rounded-[12px] bg-surface-subtle hover:bg-surface border transition-[background-color,border-color,box-shadow] duration-150 flex items-center justify-between gap-3 group focus-visible:outline-none focus-ring ${
                      isEntering
                        ? "border-brand-500 bg-surface shadow-elevated"
                        : "border-transparent hover:border-brand-500/40 hover:shadow-card"
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-9 h-9 rounded-[8px] bg-surface shadow-card text-neutral-600 group-hover:text-brand-700 group-hover:bg-brand-50 flex items-center justify-center shrink-0 transition-colors duration-150 mt-0.5">
                        <Icon strokeWidth={1.6} className="w-4 h-4 transition-transform duration-150 group-hover:scale-105" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="text-[13px] font-semibold text-neutral-900 group-hover:text-brand-700 transition-colors">
                            {portal.name}
                          </span>
                          <span className="font-mono text-[10px] text-neutral-400">
                            {portal.meta}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-500 mt-0.5 leading-snug">
                          {portal.description}
                        </p>
                      </div>
                    </div>

                    <ArrowRight
                      strokeWidth={1.75}
                      className="w-4 h-4 text-neutral-400 group-hover:text-brand-700 group-hover:translate-x-1 transition-all duration-150 shrink-0"
                    />
                  </motion.button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-border-subtle flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleSelect("IT", "IT Console")}
                className="inline-flex items-center gap-1.5 text-neutral-600 hover:text-brand-700 font-medium transition-colors"
              >
                <Terminal strokeWidth={1.6} className="w-3.5 h-3.5" />
                <span>IT Infrastructure Console →</span>
              </button>
              <span className="font-mono text-[11px] text-neutral-400 tabular-nums">
                {statusTime} IST
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Institutional Footer */}
      <footer className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 border-t border-border-subtle flex flex-wrap items-center justify-between gap-3 text-[11px] text-neutral-500">
        <span>CSE Nexus · Navodaya Institute of Technology, Raichur</span>
        <div className="flex items-center gap-4">
          <StatusDot label="API Gateway" variant="success" />
          <StatusDot label="MongoDB Atlas" variant="success" />
          <Link href="/design" className="hover:text-neutral-900 underline underline-offset-2 sm:hidden">
            Design System
          </Link>
        </div>
      </footer>
    </div>
  );
}
