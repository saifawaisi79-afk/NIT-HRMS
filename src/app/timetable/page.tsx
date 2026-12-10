"use client";

import React, { useState } from "react";
import {
  CalendarDays,
  Clock,
  Plus,
  Trash2,
  AlertTriangle,
  Building,
  User,
  BookOpen,
  Filter,
  Printer,
  FileDown,
  CheckCircle,
  GraduationCap,
  Layers,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { TimetableEntry } from "@/lib/data/cse-demo-data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

export default function TimetablePage() {
  const { timetable, addTimetableSlot, deleteTimetableSlot, subjects, facultyList, showToast } =
    useDepartment();

  const [activeViewMode, setActiveViewMode] = useState<"official" | "interactive">("official");
  const [selectedSemester, setSelectedSemester] = useState<number>(6);
  const [selectedSection, setSelectedSection] = useState<string>("A");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [conflictError, setConflictError] = useState<string | null>(null);

  // Form for adding slot
  const [formData, setFormData] = useState({
    day: "Monday" as TimetableEntry["day"],
    period: 1,
    timeSlot: "09:00 AM - 09:50 AM",
    subjectCode: "18CS63",
    subjectName: "WT (Web Technology)",
    facultyName: "Prof. Shazia",
    room: "CS-201",
    semester: 6,
    section: "A" as "A" | "B" | "C",
    type: "Lecture" as "Lecture" | "Lab" | "Tutorial",
  });

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
  const periods = [
    { num: 1, time: "09:00 AM - 09:50 AM", label: "09.00AM-09.50AM" },
    { num: 2, time: "09:50 AM - 10:40 AM", label: "09.50AM-10.40AM" },
    { num: 3, time: "11:00 AM - 11:50 AM", label: "11.00AM-11.50AM" },
    { num: 4, time: "11:50 AM - 12:40 PM", label: "11.50AM-12.40PM" },
    { num: 5, time: "01:40 PM - 02:30 PM", label: "01.40PM-02.30PM" },
    { num: 6, time: "02:30 PM - 03:20 PM", label: "02.30PM-03.20PM" },
    { num: 7, time: "03:40 PM - 04:30 PM", label: "03.40PM-04.30PM" },
  ];

  // Filter slots for current semester & section
  const currentSlots = timetable.filter(
    (t) => t.semester === selectedSemester && t.section === selectedSection
  );

  const getSlot = (day: string, periodNum: number) => {
    return currentSlots.find((s) => s.day === day && s.period === periodNum);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setConflictError(null);

    const res = addTimetableSlot({
      ...formData,
      semester: selectedSemester,
      section: selectedSection as "A" | "B" | "C",
    });

    if (!res.success) {
      setConflictError(res.conflict || "Conflict detected in schedule.");
      showToast("Scheduling Conflict", res.conflict || "Conflict occurred", "error");
    } else {
      setIsAddModalOpen(false);
      setConflictError(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-5 animate-fade-in pb-10 text-neutral-800">
      <Breadcrumbs items={[{ label: "Academics" }, { label: "Timetable Matrix", href: "/timetable" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="page-title">
              Department Timetable Matrix
            </h1>
            <Badge variant="brand">Even Semester 2026-27</Badge>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            Navodaya Institute of Technology Raichur • Department of Computer Science &amp; Engineering (W.E.F: 04/04/2022)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handlePrint}
            leftIcon={<Printer className="w-3.5 h-3.5" />}
          >
            Print Matrix
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Add Class Slot
          </Button>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="inline-flex rounded-[6px] border border-neutral-200 bg-neutral-100 p-0.5 text-xs">
        <button
          onClick={() => setActiveViewMode("official")}
          className={`flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-[5px] transition-colors whitespace-nowrap ${
            activeViewMode === "official"
              ? "bg-surface text-neutral-900 border border-neutral-200 font-semibold"
              : "text-neutral-600 hover:text-neutral-900"
          }`}
        >
          <Building className="w-3.5 h-3.5 text-brand-700" strokeWidth={1.5} />
          <span>NIT Official Master Document (Sem 6 &amp; 8)</span>
        </button>

        <button
          onClick={() => setActiveViewMode("interactive")}
          className={`flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-[5px] transition-colors whitespace-nowrap ${
            activeViewMode === "interactive"
              ? "bg-surface text-neutral-900 border border-neutral-200 font-semibold"
              : "text-neutral-600 hover:text-neutral-900"
          }`}
        >
          <Layers className="w-3.5 h-3.5 text-brand-700" strokeWidth={1.5} />
          <span>Interactive Class Scheduler</span>
        </button>
      </div>

      {/* VIEW 1: NIT RAICHUR OFFICIAL MASTER DOCUMENT */}
      {activeViewMode === "official" && (
        <div className="bg-surface rounded-[10px] border border-neutral-200 p-6 lg:p-8 space-y-6 text-neutral-900 print:border-none print:p-0">
          {/* Header */}
          <div className="text-center border-b-2 border-neutral-900 pb-4">
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-tight text-neutral-900 font-serif">
              Navodaya Institute of Technology
            </h2>
            <p className="text-[11px] text-neutral-600 font-medium">
              Approved by AICTE Delhi | Affiliated to VTU Belagavi | Accredited with NAAC &apos;A&apos; Grade
            </p>
            <p className="text-[10px] text-neutral-500">
              Mantralayam Road, Navodaya Nagar, Raichur, Karnataka - 584 103
            </p>

            <div className="mt-3 pt-2.5 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between text-xs font-semibold uppercase">
              <span className="text-neutral-800 tracking-wider">
                DEPARTMENT OF COMPUTER SCIENCE &amp; ENGINEERING
              </span>
              <span className="text-brand-700 font-mono">
                TIME TABLE FOR EVEN SEMESTER 2021-2022 • W.E.F: 04/04/2022
              </span>
            </div>
          </div>

          {/* Master Timetable Grid */}
          <div className="overflow-x-auto">
            <table className="w-full text-center text-xs border border-neutral-300 border-collapse">
              <thead>
                <tr className="bg-neutral-100 font-semibold border-b border-neutral-300 text-[11px] text-neutral-800">
                  <th className="py-2.5 px-3 border border-neutral-300 w-24">DAY</th>
                  <th className="py-2.5 px-2 border border-neutral-300 w-12">SEM</th>
                  <th className="py-2.5 px-2 border border-neutral-300 min-w-[88px] font-mono">09:00–09:50</th>
                  <th className="py-2.5 px-2 border border-neutral-300 min-w-[88px] font-mono">09:50–10:40</th>
                  <th className="py-2.5 px-1 border border-neutral-300 bg-neutral-100 text-[10px] w-14 font-semibold">
                    BREAK<br /><span className="font-mono font-normal text-[9px] text-neutral-500">10:40–11:00</span>
                  </th>
                  <th className="py-2.5 px-2 border border-neutral-300 min-w-[88px] font-mono">11:00–11:50</th>
                  <th className="py-2.5 px-2 border border-neutral-300 min-w-[88px] font-mono">11:50–12:40</th>
                  <th className="py-2.5 px-1 border border-neutral-300 bg-neutral-100 text-[10px] w-14 font-semibold">
                    LUNCH<br /><span className="font-mono font-normal text-[9px] text-neutral-500">12:40–01:40</span>
                  </th>
                  <th className="py-2.5 px-2 border border-neutral-300 min-w-[88px] font-mono">01:40–02:30</th>
                  <th className="py-2.5 px-2 border border-neutral-300 min-w-[88px] font-mono">02:30–03:20</th>
                  <th className="py-2.5 px-1 border border-neutral-300 bg-neutral-100 text-[10px] w-14 font-semibold">
                    BREAK<br /><span className="font-mono font-normal text-[9px] text-neutral-500">03:20–03:40</span>
                  </th>
                  <th className="py-2.5 px-2 border border-neutral-300 min-w-[88px] font-mono">03:40–04:30</th>
                </tr>
              </thead>
              <tbody className="font-medium text-[11px] text-neutral-800">
                {/* MONDAY */}
                <tr>
                  <td rowSpan={2} className="py-3 px-3 font-semibold uppercase tracking-wider bg-neutral-50 border border-neutral-300 text-neutral-900">
                    MONDAY
                  </td>
                  <td className="py-2 border border-neutral-300 font-mono font-semibold bg-neutral-100">6</td>
                  <td className="p-2 border border-neutral-300 font-semibold">WT</td>
                  <td className="p-2 border border-neutral-300 font-semibold">SSWCD</td>
                  <td rowSpan={12} className="border border-neutral-300 bg-surface-subtle text-[10px] font-semibold text-neutral-400 p-1">
                    BREAK
                  </td>
                  <td className="p-2 border border-neutral-300 font-semibold">APTITUDE</td>
                  <td className="p-2 border border-neutral-300 font-semibold">CG</td>
                  <td rowSpan={12} className="border border-neutral-300 bg-surface-subtle text-[10px] font-semibold text-neutral-400 p-1">
                    LUNCH
                  </td>
                  <td className="p-2 border border-neutral-300 font-semibold">JAVA &amp; J2EE</td>
                  <td className="p-2 border border-neutral-300 font-semibold">CG</td>
                  <td rowSpan={12} className="border border-neutral-300 bg-surface-subtle text-[10px] font-semibold text-neutral-400 p-1">
                    BREAK
                  </td>
                  <td className="p-2 border border-neutral-300 font-medium text-neutral-600 bg-surface-subtle">SPORTS</td>
                </tr>
                <tr className="border-b-2 border-neutral-300">
                  <td className="py-2 border border-neutral-300 font-mono font-semibold bg-neutral-100">8</td>
                  <td className="p-2 border border-neutral-300 font-semibold">IOT</td>
                  <td className="p-2 border border-neutral-300 font-semibold">NSD</td>
                  <td colSpan={2} className="p-2 border border-neutral-300 bg-surface-subtle font-semibold text-neutral-800">
                    SEMINAR
                  </td>
                  <td colSpan={3} className="p-2 border border-neutral-300 bg-brand-50 font-semibold text-brand-700">
                    PROJECT WORK
                  </td>
                </tr>

                {/* TUESDAY */}
                <tr>
                  <td rowSpan={2} className="py-3 px-3 font-semibold uppercase tracking-wider bg-neutral-50 border border-neutral-300 text-neutral-900">
                    TUESDAY
                  </td>
                  <td className="py-2 border border-neutral-300 font-mono font-semibold bg-neutral-100">6</td>
                  <td className="p-2 border border-neutral-300 font-semibold">18CVXXX</td>
                  <td className="p-2 border border-neutral-300 font-semibold">WT</td>
                  <td className="p-2 border border-neutral-300 font-semibold">JAVA &amp; J2EE</td>
                  <td className="p-2 border border-neutral-300 font-semibold">CG(T)</td>
                  <td className="p-2 border border-neutral-300 font-semibold">SSWCD(T)</td>
                  <td className="p-2 border border-neutral-300 font-semibold">18CVXXX</td>
                  <td className="p-2 border border-neutral-300 font-medium text-neutral-600 bg-surface-subtle">LIBRARY</td>
                </tr>
                <tr className="border-b-2 border-neutral-300">
                  <td className="py-2 border border-neutral-300 font-mono font-semibold bg-neutral-100">8</td>
                  <td className="p-2 border border-neutral-300 font-semibold">NSD</td>
                  <td className="p-2 border border-neutral-300 font-semibold">IOT</td>
                  <td colSpan={2} className="p-2 border border-neutral-300 bg-surface-subtle font-semibold text-neutral-800">
                    APTITUDE
                  </td>
                  <td colSpan={3} className="p-2 border border-neutral-300 bg-brand-50 font-semibold text-brand-700">
                    PROJECT WORK
                  </td>
                </tr>

                {/* WEDNESDAY */}
                <tr>
                  <td rowSpan={2} className="py-3 px-3 font-semibold uppercase tracking-wider bg-neutral-50 border border-neutral-300 text-neutral-900">
                    WEDNESDAY
                  </td>
                  <td className="py-2 border border-neutral-300 font-mono font-semibold bg-neutral-100">6</td>
                  <td className="p-2 border border-neutral-300 font-semibold">JAVA &amp; J2EE</td>
                  <td className="p-2 border border-neutral-300 font-semibold">SSWCD</td>
                  <td className="p-2 border border-neutral-300 font-semibold">CG</td>
                  <td className="p-2 border border-neutral-300 font-semibold">PC</td>
                  <td colSpan={3} className="p-2 border border-neutral-300 bg-brand-50 font-semibold text-brand-700">
                    MAD (B1) / CG (B2) LAB
                  </td>
                </tr>
                <tr className="border-b-2 border-neutral-300">
                  <td className="py-2 border border-neutral-300 font-mono font-semibold bg-neutral-100">8</td>
                  <td className="p-2 border border-neutral-300 font-semibold">IOT</td>
                  <td className="p-2 border border-neutral-300 font-semibold">NSD</td>
                  <td colSpan={2} className="p-2 border border-neutral-300 bg-surface-subtle font-semibold text-neutral-800">
                    SEMINAR
                  </td>
                  <td colSpan={3} className="p-2 border border-neutral-300 bg-brand-50 font-semibold text-brand-700">
                    PROJECT WORK
                  </td>
                </tr>

                {/* THURSDAY */}
                <tr>
                  <td rowSpan={2} className="py-3 px-3 font-semibold uppercase tracking-wider bg-neutral-50 border border-neutral-300 text-neutral-900">
                    THURSDAY
                  </td>
                  <td className="py-2 border border-neutral-300 font-mono font-semibold bg-neutral-100">6</td>
                  <td className="p-2 border border-neutral-300 font-semibold">WT</td>
                  <td className="p-2 border border-neutral-300 font-semibold">18CVXXX</td>
                  <td className="p-2 border border-neutral-300 font-semibold">JAVA &amp; J2EE</td>
                  <td className="p-2 border border-neutral-300 font-semibold">SSWCD</td>
                  <td colSpan={3} className="p-2 border border-neutral-300 bg-brand-50 font-semibold text-brand-700">
                    CG (B1) / SS&amp;OS (B2) LAB
                  </td>
                </tr>
                <tr className="border-b-2 border-neutral-300">
                  <td className="py-2 border border-neutral-300 font-mono font-semibold bg-neutral-100">8</td>
                  <td className="p-2 border border-neutral-300 font-semibold">NSD</td>
                  <td className="p-2 border border-neutral-300 font-semibold">APTITUDE</td>
                  <td className="p-2 border border-neutral-300 font-semibold">NSD</td>
                  <td className="p-2 border border-neutral-300 font-semibold">LIBRARY</td>
                  <td colSpan={3} className="p-2 border border-neutral-300 bg-brand-50 font-semibold text-brand-700">
                    PROJECT WORK
                  </td>
                </tr>

                {/* FRIDAY */}
                <tr>
                  <td rowSpan={2} className="py-3 px-3 font-semibold uppercase tracking-wider bg-neutral-50 border border-neutral-300 text-neutral-900">
                    FRIDAY
                  </td>
                  <td className="py-2 border border-neutral-300 font-mono font-semibold bg-neutral-100">6</td>
                  <td className="p-2 border border-neutral-300 font-semibold">CG</td>
                  <td className="p-2 border border-neutral-300 font-semibold">18CVXXX</td>
                  <td className="p-2 border border-neutral-300 font-semibold">SSWCD</td>
                  <td className="p-2 border border-neutral-300 font-semibold">WT(T)</td>
                  <td colSpan={3} className="p-2 border border-neutral-300 bg-brand-50 font-semibold text-brand-700">
                    SS&amp;OS (B1) / MAD (B2) LAB
                  </td>
                </tr>
                <tr className="border-b-2 border-neutral-300">
                  <td className="py-2 border border-neutral-300 font-mono font-semibold bg-neutral-100">8</td>
                  <td colSpan={2} className="p-2 border border-neutral-300 bg-surface-subtle font-semibold text-neutral-800">
                    SEMINAR
                  </td>
                  <td className="p-2 border border-neutral-300 font-semibold">IOT</td>
                  <td className="p-2 border border-neutral-300 font-semibold">NSD</td>
                  <td colSpan={3} className="p-2 border border-neutral-300 bg-brand-50 font-semibold text-brand-700">
                    PROJECT WORK
                  </td>
                </tr>

                {/* SATURDAY */}
                <tr>
                  <td rowSpan={2} className="py-3 px-3 font-semibold uppercase tracking-wider bg-neutral-50 border border-neutral-300 text-neutral-900">
                    SATURDAY
                  </td>
                  <td className="py-2 border border-neutral-300 font-mono font-semibold bg-neutral-100">6</td>
                  <td className="p-2 border border-neutral-300 font-semibold">SSWCD</td>
                  <td className="p-2 border border-neutral-300 font-semibold">JAVA &amp; J2EE</td>
                  <td className="p-2 border border-neutral-300 font-semibold">WT</td>
                  <td className="p-2 border border-neutral-300 font-semibold">18CVXXX</td>
                  <td colSpan={3} className="p-2 border border-neutral-300 bg-neutral-50 text-neutral-500 font-mono text-[10px]">
                    Afternoon Departmental Review / Half Day
                  </td>
                </tr>
                <tr className="border-b border-neutral-300">
                  <td className="py-2 border border-neutral-300 font-mono font-semibold bg-neutral-100">8</td>
                  <td className="p-2 border border-neutral-300 font-semibold">IOT</td>
                  <td colSpan={3} className="p-2 border border-neutral-300 bg-surface-subtle font-semibold text-neutral-800">
                    SEMINAR
                  </td>
                  <td colSpan={3} className="p-2 border border-neutral-300 bg-neutral-50 text-neutral-500 font-mono text-[10px]">
                    Major Project Evaluation
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Subject & Faculty Assignment Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-4 border-t border-neutral-200 text-xs">
            <div className="border border-neutral-200 rounded-[10px] overflow-hidden">
              <div className="px-3.5 py-2.5 bg-neutral-100 border-b border-neutral-200 text-neutral-900 font-semibold text-xs uppercase tracking-[0.06em] flex items-center justify-between">
                <span>6th Semester (Even Sem 2021-2022)</span>
                <span className="text-brand-700 text-[11px] font-mono">CSE SECTION A</span>
              </div>
              <table className="w-full text-left text-xs">
                <tbody className="divide-y divide-neutral-200/70">
                  <tr className="hover:bg-neutral-50">
                    <td className="p-2.5 font-mono font-semibold text-neutral-900 w-1/2">18CS61 - SSW &amp; CD</td>
                    <td className="p-2.5 text-neutral-700">Prof. Shanthi</td>
                  </tr>
                  <tr className="hover:bg-neutral-50">
                    <td className="p-2.5 font-mono font-semibold text-neutral-900">18CS62 - CG</td>
                    <td className="p-2.5 text-neutral-700">Prof. Siva Kumar Reddy</td>
                  </tr>
                  <tr className="hover:bg-neutral-50">
                    <td className="p-2.5 font-mono font-semibold text-neutral-900">18CS63 - WT</td>
                    <td className="p-2.5 text-neutral-700">Prof. Shazia</td>
                  </tr>
                  <tr className="hover:bg-neutral-50">
                    <td className="p-2.5 font-mono font-semibold text-neutral-900">18CS644 - JAVA &amp; J2EE</td>
                    <td className="p-2.5 text-neutral-700">Prof. Vijay Kumar Yadav</td>
                  </tr>
                  <tr className="hover:bg-neutral-50">
                    <td className="p-2.5 font-mono font-semibold text-neutral-900">18CVXXX</td>
                    <td className="p-2.5 text-neutral-700">Core Faculty</td>
                  </tr>
                  <tr className="hover:bg-neutral-50">
                    <td className="p-2.5 font-mono font-semibold text-neutral-900">18CSL66 - SSW LAB</td>
                    <td className="p-2.5 text-neutral-700">Prof. Shanthi / Prof. Supriya</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="border border-neutral-200 rounded-[10px] overflow-hidden">
              <div className="px-3.5 py-2.5 bg-neutral-100 border-b border-neutral-200 text-neutral-900 font-semibold text-xs uppercase tracking-[0.06em] flex items-center justify-between">
                <span>8th Semester (Even Sem 2021-2022)</span>
                <span className="text-success text-[11px] font-mono">FINAL YEAR BATCH</span>
              </div>
              <table className="w-full text-left text-xs">
                <tbody className="divide-y divide-neutral-200/70">
                  <tr className="hover:bg-neutral-50">
                    <td className="p-2.5 font-mono font-semibold text-neutral-900 w-1/2">18CS81 - IOT</td>
                    <td className="p-2.5 text-neutral-700">Prof. Siva Kumar Reddy</td>
                  </tr>
                  <tr className="hover:bg-neutral-50">
                    <td className="p-2.5 font-mono font-semibold text-neutral-900">18CS824 - NSD</td>
                    <td className="p-2.5 text-neutral-700">Prof. Minhaz Fatima</td>
                  </tr>
                  <tr className="hover:bg-neutral-50">
                    <td className="p-2.5 font-mono font-semibold text-neutral-900">17CS84 - INTERNSHIP</td>
                    <td className="p-2.5 text-neutral-700">Prof. Shazia</td>
                  </tr>
                  <tr className="hover:bg-neutral-50">
                    <td className="p-2.5 font-mono font-semibold text-neutral-900">17CSP85 - PROJECT PHASE-II</td>
                    <td className="p-2.5 text-neutral-700">Prof. Minhaz Fatima</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: INTERACTIVE SCHEDULER */}
      {activeViewMode === "interactive" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-surface border border-neutral-200 rounded-[10px]">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-medium text-neutral-600">Semester:</span>
                <select
                  value={selectedSemester}
                  onChange={(e) => setSelectedSemester(Number(e.target.value))}
                  className="h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>Semester {s}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-medium text-neutral-600">Section:</span>
                <div className="inline-flex rounded-[6px] border border-neutral-200 bg-neutral-100 p-0.5">
                  {["A", "B", "C"].map((sec) => (
                    <button
                      key={sec}
                      onClick={() => setSelectedSection(sec)}
                      className={`px-2.5 py-1 font-medium rounded-[5px] transition-colors ${
                        selectedSection === sec
                          ? "bg-surface text-neutral-900 border border-neutral-200 font-semibold"
                          : "text-neutral-600 hover:text-neutral-900"
                      }`}
                    >
                      {sec}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Button
              size="sm"
              variant="primary"
              onClick={() => setIsAddModalOpen(true)}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
            >
              Add Period Slot
            </Button>
          </div>

          <div className="bg-surface rounded-[10px] border border-neutral-200 overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 uppercase tracking-[0.06em] text-[11px] font-semibold">
                  <th className="py-2.5 px-3.5 w-28">Day</th>
                  {periods.map((p) => (
                    <th key={p.num} className="py-2.5 px-2 text-center min-w-[125px]">
                      <div>Period {p.num}</div>
                      <div className="text-[10px] font-mono font-normal text-neutral-400">{p.time}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/70">
                {days.map((day) => (
                  <tr key={day} className="hover:bg-neutral-50/50">
                    <td className="py-3 px-3.5 font-semibold text-neutral-900 bg-neutral-50 border-r border-neutral-200">
                      {day}
                    </td>
                    {periods.map((p) => {
                      const slot = getSlot(day, p.num);
                      return (
                        <td key={p.num} className="p-1.5 border-r border-neutral-200/70 text-center">
                          {slot ? (
                            <div className="p-2 rounded-[6px] bg-surface-subtle border border-neutral-200 text-left relative group">
                              <p className="font-mono font-semibold text-neutral-900 text-xs">{slot.subjectCode}</p>
                              <p className="text-[11px] text-neutral-600 truncate">{slot.subjectName}</p>
                              <p className="text-[11px] text-brand-700 font-medium mt-0.5 truncate">{slot.facultyName}</p>
                              <p className="text-[10px] text-neutral-400">Room: {slot.room}</p>
                              <button
                                onClick={() => deleteTimetableSlot(slot.id)}
                                className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 p-1 text-neutral-400 hover:text-danger transition"
                                title="Delete Slot"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setFormData({
                                  ...formData,
                                  day,
                                  period: p.num,
                                  timeSlot: p.time,
                                });
                                setIsAddModalOpen(true);
                              }}
                              className="w-full h-16 rounded-[6px] border border-dashed border-neutral-300 hover:border-brand-500 text-neutral-400 hover:text-brand-700 flex items-center justify-center transition-colors"
                              aria-label={`Add slot for ${day} Period ${p.num}`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Add Class Slot */}
      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Add Class Slot"
          size="md"
        >
          <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
            {conflictError && (
              <div className="p-2.5 rounded-[6px] bg-danger-bg border border-danger-border text-danger text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-danger" />
                <span>{conflictError}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Day of Week</label>
                <select
                  value={formData.day}
                  onChange={(e) => setFormData({ ...formData, day: e.target.value as any })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[6px] text-xs bg-surface text-neutral-900 outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                >
                  {days.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Period (Time Slot)</label>
                <select
                  value={formData.period}
                  onChange={(e) => {
                    const pNum = Number(e.target.value);
                    const pObj = periods.find((p) => p.num === pNum);
                    setFormData({
                      ...formData,
                      period: pNum,
                      timeSlot: pObj?.time || formData.timeSlot,
                    });
                  }}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[6px] text-xs bg-surface text-neutral-900 outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                >
                  {periods.map((p) => (
                    <option key={p.num} value={p.num}>
                      Period {p.num} ({p.time})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Course Code &amp; Title</label>
                <select
                  value={formData.subjectCode}
                  onChange={(e) => {
                    const code = e.target.value;
                    const sub = subjects.find((s) => s.code === code);
                    setFormData({
                      ...formData,
                      subjectCode: code,
                      subjectName: sub?.name || "",
                      facultyName: sub?.facultyName || formData.facultyName,
                    });
                  }}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[6px] text-xs bg-surface text-neutral-900 outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.code}>
                      {s.code}: {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Assigned Faculty</label>
                <select
                  value={formData.facultyName}
                  onChange={(e) => setFormData({ ...formData, facultyName: e.target.value })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[6px] text-xs bg-surface text-neutral-900 outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                >
                  {facultyList.map((f) => (
                    <option key={f.id} value={f.name}>
                      {f.name} ({f.designation})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Room / Lab Facility</label>
                <input
                  type="text"
                  required
                  value={formData.room}
                  onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                  placeholder="e.g. CS-201 or Systems Lab"
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Instruction Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[6px] text-xs bg-surface text-neutral-900 outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                >
                  <option value="Lecture">Lecture</option>
                  <option value="Lab">Lab Session</option>
                  <option value="Tutorial">Tutorial</option>
                </select>
              </div>
            </div>

            <div className="pt-3 flex items-center justify-end gap-2 border-t border-neutral-200">
              <Button
                variant="secondary"
                size="sm"
                type="button"
                onClick={() => setIsAddModalOpen(false)}
              >
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit">
                Save Class Slot
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
