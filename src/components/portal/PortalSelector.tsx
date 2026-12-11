"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  UserCheck,
  Shield,
  CreditCard,
  ArrowRight,
  Bell,
  BookOpen,
  CalendarDays,
  TrendingUp,
  CheckCircle2,
  Activity,
  Terminal,
  Layers,
  ChevronRight,
} from "lucide-react";
import { useDepartment, PortalType } from "@/context/DepartmentContext";
import { Badge } from "@/components/ui/Badge";

const announcements = [
  "Exam schedule for Semester VI is now live — refer to Academic Calendar",
  "Convocation Ceremony registrations remain open until 30th September",
  "Faculty appraisal submissions due by 20th October via Faculty Portal",
  "Scholarship disbursement for Batch 2022–26 processed on 12th September",
  "System maintenance window: Sunday 02:00 AM – 04:00 AM IST",
  "Department Heads: verify semester timetable matrix before 15th October",
];

const features = [
  {
    icon: BookOpen,
    title: "Unified Academic Records",
    desc: "Attendance, grades, course history and documents — organized in one source of truth across every portal.",
    tag: "Core Module",
  },
  {
    icon: CalendarDays,
    title: "Smart Timetable Engine",
    desc: "Conflict-aware slot allocation, room schedules, and balanced AICTE faculty teaching norms.",
    tag: "Scheduling",
  },
  {
    icon: TrendingUp,
    title: "Real-Time Analytics",
    desc: "Live attendance compliance tracking, fee collection visibility, and executive department KPIs.",
    tag: "Insights",
  },
];

const systemStatus = [
  { label: "API Server" },
  { label: "Database" },
  { label: "Auth Service" },
  { label: "File Storage" },
];

export default function PortalSelector() {
  const router = useRouter();
  const { selectPortal, showToast } = useDepartment();

  const [tickerIdx, setTickerIdx] = useState(0);
  const [fade, setFade] = useState(true);
  const [statusTime, setStatusTime] = useState(() => {
    const now = new Date();
    return now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  });

  useEffect(() => {
    const tick = setInterval(() => {
      const now = new Date();
      setStatusTime(now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }));
    }, 60000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setTickerIdx((i) => (i + 1) % announcements.length);
        setFade(true);
      }, 250);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  const handleSelect = (portalId: PortalType, portalName: string) => {
    selectPortal(portalId);
    showToast(
      `${portalName} Activated`,
      `Workspace session ready for ${portalName}.`,
      "success"
    );
    router.push("/");
  };

  const portalList = [
    {
      id: "Student" as PortalType,
      name: "Student Portal",
      badge: "Self-Service",
      variant: "brand" as const,
      description: "Personal workspace, attendance & academic records",
      icon: GraduationCap,
    },
    {
      id: "Faculty" as PortalType,
      name: "Faculty Portal",
      badge: "Academic & Teaching",
      variant: "brand" as const,
      description: "Teaching workload, attendance marking & evaluation",
      icon: UserCheck,
    },
    {
      id: "HOD" as PortalType,
      name: "HOD Portal",
      badge: "Dept. Management",
      variant: "brand" as const,
      description: "Department oversight, timetable & executive approvals",
      icon: Shield,
    },
    {
      id: "Administration" as PortalType,
      name: "Administration Portal",
      badge: "College Admin",
      variant: "brand" as const,
      description: "Admissions, fee ledgers, payroll & college operations",
      icon: CreditCard,
    },
  ];

  const heroStats = [
    { value: "4", label: "Active Portals", type: "dot" as const },
    { value: "16", label: "Academic Modules", type: "dotBrand" as const },
    { value: "100%", label: "Data Integrity", type: "check" as const },
    { value: "24/7", label: "Availability", type: "activity" as const },
  ];

  return (
    <div className="min-h-screen w-full flex flex-col justify-between p-4 sm:p-6 lg:p-10 relative overflow-hidden bg-page text-neutral-900 font-sans antialiased">
      {/* Subtle architectural dot canvas (approx. 5% ink opacity) */}
      <div className="bg-dot-subtle absolute inset-0 pointer-events-none" />

      {/* Top Announcement Ticker */}
      <div className="w-full max-w-6xl mx-auto mb-6 relative z-10">
        <div className="flex items-center gap-3 bg-surface border border-neutral-200 rounded-[10px] px-4 py-2.5 shadow-card">
          <div className="flex items-center gap-1.5 shrink-0">
            <Bell strokeWidth={1.75} className="w-3.5 h-3.5 text-brand-700" />
            <span className="text-[10px] font-bold text-brand-700 uppercase tracking-widest">
              Notice
            </span>
          </div>
          <div className="w-px h-4 bg-neutral-200 shrink-0" />
          <p
            style={{ transition: "opacity 0.25s ease", opacity: fade ? 1 : 0 }}
            className="text-xs sm:text-[13px] font-medium text-neutral-600 truncate flex-1"
          >
            {announcements[tickerIdx]}
          </p>
          <span className="shrink-0 text-[11px] font-mono tabular-nums text-neutral-400">
            {tickerIdx + 1}/{announcements.length}
          </span>
        </div>
      </div>

      {/* Main Split Hero Grid (Restored Previous Starting Page Layout) */}
      <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center relative z-10 py-4 lg:py-8">
        {/* Left: Hero Messaging & 2x2 Metrics */}
        <div className="lg:col-span-6 lg:pr-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-neutral-200 shadow-card mb-5">
            <span className="w-2 h-2 rounded-full bg-accent-500 shrink-0" />
            <span className="text-[11px] font-semibold text-brand-700 tracking-wider uppercase">
              NIT Portal HRMS • CSE Nexus
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold text-neutral-900 tracking-[-0.03em] leading-[1.06]">
            The Modern
            <br />
            <span className="text-brand-700">Workforce Platform</span>
          </h1>

          <p className="text-neutral-600 text-sm sm:text-base font-normal mt-4 max-w-md leading-relaxed">
            Role-based portals, real-time analytics, and complete academic &amp; department management in one unified system.
          </p>

          <div className="grid grid-cols-2 gap-3.5 mt-8 max-w-md">
            {heroStats.map((stat) => (
              <div
                key={stat.label}
                className="bg-surface rounded-[10px] p-4 sm:p-5 border border-neutral-200 hover:border-neutral-300 shadow-card hover:shadow-popover transition-all duration-150 relative overflow-hidden group"
              >
                <div className="absolute top-0 inset-x-0 h-[2px] bg-brand-700 opacity-0 group-hover:opacity-100 transition-opacity duration-150" />
                <div className="flex items-center justify-between">
                  <span className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight tabular-nums block">
                    {stat.value}
                  </span>
                  {stat.type === "dot" && <span className="w-2 h-2 rounded-full bg-brand-500" />}
                  {stat.type === "dotBrand" && <span className="w-2 h-2 rounded-full bg-accent-500" />}
                  {stat.type === "check" && <CheckCircle2 strokeWidth={1.75} className="w-4 h-4 text-success-solid" />}
                  {stat.type === "activity" && <Activity strokeWidth={1.75} className="w-4 h-4 text-brand-700" />}
                </div>
                <span className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider mt-1.5 block">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Elevated Workspace Launcher Card */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="bg-surface rounded-[14px] p-6 sm:p-8 shadow-modal border border-neutral-200 border-t-[3px] border-t-brand-700 max-w-[500px] w-full relative">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[8px] bg-brand-cta text-white flex items-center justify-center font-bold text-xs tracking-wider shadow-card">
                  NIT
                </div>
                <div>
                  <div className="text-base font-bold tracking-tight text-neutral-900 flex items-center gap-1.5">
                    <span>CSE Nexus</span>
                    <span className="text-brand-700 font-semibold text-xs">• Portal</span>
                  </div>
                  <p className="text-[11px] text-neutral-500">
                    Navodaya Institute of Technology
                  </p>
                </div>
              </div>
              <Badge variant="brand" size="sm">
                Direct Access
              </Badge>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 mt-5 tracking-tight">
              Select Portal
            </h2>
            <p className="text-xs sm:text-[13px] text-neutral-500 mt-1 mb-5">
              Click a portal below to enter instantly into your department workspace
            </p>

            {/* 4 Stacked Portal Rows */}
            <div className="space-y-2.5">
              {portalList.map((portal) => {
                const Icon = portal.icon;
                return (
                  <button
                    key={portal.id}
                    type="button"
                    onClick={() => handleSelect(portal.id, portal.name)}
                    className="w-full text-left p-3.5 rounded-[10px] border border-neutral-200 bg-surface-subtle hover:bg-surface hover:border-brand-600 hover:shadow-card transition-all duration-150 flex items-center justify-between gap-3 group focus-visible:outline-none focus-ring"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-[8px] border border-neutral-200 bg-surface text-neutral-500 group-hover:bg-brand-50 group-hover:text-brand-700 group-hover:border-brand-100 flex items-center justify-center shrink-0 transition-colors duration-150">
                        <Icon strokeWidth={1.6} className="w-[18px] h-[18px]" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-neutral-900 text-sm tracking-tight group-hover:text-brand-700 transition-colors">
                            {portal.name}
                          </span>
                          <Badge variant={portal.variant} size="sm">
                            {portal.badge}
                          </Badge>
                        </div>
                        <p className="text-xs text-neutral-500 mt-0.5 leading-snug">
                          {portal.description}
                        </p>
                      </div>
                    </div>

                    <div className="w-7 h-7 rounded-[6px] flex items-center justify-center bg-surface border border-neutral-200 text-neutral-500 group-hover:bg-brand-cta group-hover:border-brand-cta group-hover:text-white transition-colors duration-150 shrink-0">
                      <ArrowRight strokeWidth={1.75} className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 pt-4 border-t border-neutral-200 flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleSelect("IT", "IT Portal")}
                className="inline-flex items-center gap-1.5 text-brand-600 hover:text-brand-700 hover:underline font-medium transition-colors"
              >
                <Terminal strokeWidth={1.5} className="w-3.5 h-3.5" />
                <span>IT Infrastructure Console &rarr;</span>
              </button>
              <span className="text-[11px] font-mono text-neutral-400">AY 2026–27</span>
            </div>
          </div>
        </div>
      </div>

      {/* Platform Highlights */}
      <div className="max-w-6xl w-full mx-auto mt-6 mb-5 relative z-10">
        <div className="flex items-center gap-2 mb-3">
          <Layers strokeWidth={1.6} className="w-3.5 h-3.5 text-brand-700" />
          <span className="overline-label">Platform Highlights</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {features.map((f) => {
            const FIcon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-surface rounded-[10px] border border-neutral-200 hover:border-neutral-300 p-4 sm:p-5 shadow-card transition-all duration-150 group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-9 h-9 rounded-[8px] bg-surface-subtle border border-neutral-200 text-neutral-500 group-hover:text-brand-700 flex items-center justify-center transition-colors">
                    <FIcon strokeWidth={1.6} className="w-[18px] h-[18px]" />
                  </div>
                  <Badge variant="neutral" size="sm">
                    {f.tag}
                  </Badge>
                </div>
                <h3 className="text-sm font-semibold text-neutral-900 mb-1 flex items-center justify-between">
                  <span>{f.title}</span>
                  <ChevronRight strokeWidth={1.5} className="w-3.5 h-3.5 text-neutral-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-xs text-neutral-500 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* System Status Strip */}
      <div className="max-w-6xl w-full mx-auto relative z-10 pb-2">
        <div className="bg-surface border border-neutral-200 rounded-[10px] px-4 sm:px-5 py-3 flex flex-wrap items-center gap-x-6 gap-y-2 shadow-card">
          <span className="overline-label shrink-0">System Status</span>
          <div className="flex-1 flex flex-wrap gap-x-5 gap-y-1.5">
            {systemStatus.map((s) => (
              <span key={s.label} className="flex items-center gap-1.5 text-xs font-medium text-neutral-700">
                <span className="w-2 h-2 rounded-full bg-success-solid shrink-0" />
                {s.label}
              </span>
            ))}
          </div>
          <span className="text-[11px] font-mono text-neutral-500 shrink-0 tabular-nums">
            All systems operational • {statusTime} IST
          </span>
        </div>
      </div>
    </div>
  );
}
