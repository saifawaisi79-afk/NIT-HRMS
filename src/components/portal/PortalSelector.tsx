"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  UserCheck,
  Shield,
  CreditCard,
  ArrowRight,
  Terminal,
} from "lucide-react";
import { useDepartment, PortalType } from "@/context/DepartmentContext";
import { Badge } from "@/components/ui/Badge";

const announcements = [
  "Exam schedule for Semester VI is now published — refer to Academic Calendar",
  "Convocation Ceremony registrations remain open until 30th September",
  "Faculty appraisal submissions due by 20th October via Faculty Portal",
  "Scholarship disbursement for Batch 2022-26 processed on 12th September",
  "Scheduled system maintenance: Sunday 02:00 AM – 04:00 AM IST",
  "Department Heads: verify semester timetable matrix before 15th October",
];

const systemStatus = [
  { label: "Core API", status: "Operational" },
  { label: "PostgreSQL DB", status: "Operational" },
  { label: "Auth Service", status: "Operational" },
  { label: "Storage Vault", status: "Operational" },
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
      }, 200);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSelect = (portalId: PortalType, portalName: string) => {
    selectPortal(portalId);
    showToast(
      `${portalName} Active`,
      `Session established for ${portalName}. Redirecting to workspace...`,
      "success"
    );
    router.push("/");
  };

  const portalList = [
    {
      id: "Student" as PortalType,
      name: "Student Portal",
      badge: "Self-Service",
      description: "Class timetable, attendance logs, exam grades, assignments, fee receipts, and study materials.",
      icon: GraduationCap,
      contextMeta: "USN: 1NT23CS042 • Sem 5-A",
    },
    {
      id: "Faculty" as PortalType,
      name: "Faculty Portal",
      badge: "Academic & Teaching",
      description: "Course workload, lecture attendance marking, CIE marks entry, and student mentoring.",
      icon: UserCheck,
      contextMeta: "Prof. Priya Sharma • Associate Professor",
    },
    {
      id: "HOD" as PortalType,
      name: "HOD Portal",
      badge: "Department Admin",
      description: "Department oversight, timetable scheduling, faculty leave sanctions, and NAAC/NBA reports.",
      icon: Shield,
      contextMeta: "Dr. Ramesh Kumar • Professor & Head",
    },
    {
      id: "Administration" as PortalType,
      name: "Administration Portal",
      badge: "Institutional",
      description: "College admissions pipeline, student fee ledger, staff payroll ledger, and compliance audits.",
      icon: CreditCard,
      contextMeta: "Dean Office & Registrar • Academic Session 2026-27",
    },
  ];

  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-page text-neutral-900 font-sans antialiased">
      {/* Top institutional strip */}
      <header className="w-full border-b border-neutral-200 bg-surface">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-[6px] bg-brand-600 text-white flex items-center justify-center font-semibold text-xs tracking-wider">
              NIT
            </div>
            <div>
              <span className="font-semibold text-neutral-900 text-sm tracking-tight block">
                CSE Nexus
              </span>
              <span className="text-[11px] text-neutral-500 block -mt-0.5">
                Department of Computer Science &amp; Engineering
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="success" size="sm" dot>
              System Operational
            </Badge>
            <span className="text-[11px] text-neutral-400 font-mono hidden sm:inline">
              {statusTime} IST
            </span>
          </div>
        </div>

        {/* Live announcement bulletin */}
        <div className="border-t border-neutral-200/80 bg-neutral-50/70 px-4 sm:px-6 py-2">
          <div className="max-w-6xl mx-auto flex items-center gap-3 text-xs">
            <span className="font-semibold text-neutral-700 uppercase tracking-wider text-[10px] shrink-0">
              Bulletin:
            </span>
            <p
              style={{ transition: "opacity 0.2s ease", opacity: fade ? 1 : 0 }}
              className="text-neutral-600 truncate flex-1 text-xs"
            >
              {announcements[tickerIdx]}
            </p>
            <span className="text-[11px] font-mono text-neutral-400 shrink-0">
              {tickerIdx + 1}/{announcements.length}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col justify-center">
        <div className="mb-8">
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-neutral-900">
            Select Your Workspace Portal
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1 max-w-2xl leading-relaxed">
            Institutional management and academic administration portal for students, faculty, and administrative staff of the Navodaya Institute of Technology.
          </p>
        </div>

        {/* 4 Primary Workspace Portals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {portalList.map((portal) => {
            const Icon = portal.icon;
            return (
              <div
                key={portal.id}
                onClick={() => handleSelect(portal.id, portal.name)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    handleSelect(portal.id, portal.name);
                  }
                }}
                className="group p-5 bg-surface border border-neutral-200 rounded-[10px] hover:border-brand-600 hover:bg-surface-subtle transition-colors duration-150 cursor-pointer flex flex-col justify-between text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-[6px] bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-700 group-hover:bg-brand-50 group-hover:text-brand-700 group-hover:border-brand-200 transition-colors">
                        <Icon strokeWidth={1.5} className="w-4 h-4" />
                      </div>
                      <div>
                        <h2 className="text-sm font-semibold text-neutral-900 group-hover:text-brand-700 transition-colors">
                          {portal.name}
                        </h2>
                        <span className="text-[11px] text-neutral-500 font-mono">
                          {portal.contextMeta}
                        </span>
                      </div>
                    </div>
                    <Badge variant="neutral" size="sm">
                      {portal.badge}
                    </Badge>
                  </div>

                  <p className="text-xs text-neutral-600 mt-3 leading-relaxed">
                    {portal.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-neutral-200/80 flex items-center justify-between text-xs font-medium text-neutral-700 group-hover:text-brand-700 transition-colors">
                  <span>Enter workspace</span>
                  <ArrowRight strokeWidth={1.5} className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Developer / IT Portal Option */}
        <div className="mt-4 p-3.5 bg-surface-subtle border border-neutral-200 rounded-[10px] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Terminal strokeWidth={1.5} className="w-4 h-4 text-neutral-600 shrink-0" />
            <div>
              <span className="text-xs font-semibold text-neutral-800">
                IT Infrastructure &amp; System Administration
              </span>
              <span className="text-[11px] text-neutral-500 ml-2 hidden sm:inline">
                API health, deployments, security audit logs, and service status
              </span>
            </div>
          </div>
          <button
            onClick={() => handleSelect("IT", "IT Portal")}
            className="text-xs font-medium text-brand-700 hover:text-brand-800 hover:underline shrink-0"
          >
            Open IT Console &rarr;
          </button>
        </div>
      </main>

      {/* Institutional Footer */}
      <footer className="w-full border-t border-neutral-200 bg-surface py-4 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-neutral-500">
          <div className="flex items-center gap-3">
            <span>Navodaya Institute of Technology • CSE Department</span>
            <span className="hidden sm:inline text-neutral-300">•</span>
            <span className="hidden sm:inline">Academic Management Information System</span>
          </div>
          <div className="flex items-center gap-4 text-neutral-400">
            {systemStatus.map((s) => (
              <span key={s.label} className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-success-solid" />
                <span className="text-neutral-600 font-mono text-[10px]">{s.label}</span>
              </span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
