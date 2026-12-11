"use client";

import React from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Award,
  BookOpen,
  FileText,
  CreditCard,
  FilePenLine,
  Users,
  Clock,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";

export default function FacultyDashboard() {
  const { salaries } = useDepartment();

  const facultySalary =
    salaries.find((s) => s.empId === "CSE-FAC-002" || s.facultyName.toLowerCase().includes("priya")) ||
    salaries[0];

  const facultyInfo = {
    name: "Dr. Priya Sharma",
    designation: "Associate Professor",
    department: "Computer Science & Engineering",
    empId: "CSE-FAC-002",
    classesToday: 3,
    assignedStudents: 128,
    teachingHours: 16,
    avgAttendance: 88.4,
  };

  const todayClasses = [
    {
      id: "cls-1",
      period: 2,
      time: "10:00 AM – 11:00 AM",
      code: "CS501",
      subject: "Database Management Systems",
      semester: "Semester V",
      section: "Section A",
      room: "Room CS-202",
      attendanceMarked: false,
    },
    {
      id: "cls-2",
      period: 4,
      time: "02:00 PM – 04:00 PM",
      code: "CS505L",
      subject: "Database Systems & SQL Lab",
      semester: "Semester V",
      section: "Section B (Batch 1)",
      room: "Computing Lab 2",
      attendanceMarked: true,
    },
    {
      id: "cls-3",
      period: 5,
      time: "04:15 PM – 05:15 PM",
      code: "CS501",
      subject: "Database Management Systems Tutorial",
      semester: "Semester V",
      section: "Section A",
      room: "Room CS-202",
      attendanceMarked: false,
    },
  ];

  const studentsAtRisk = [
    { name: "Rohan Verma", usn: "1NT23CS003", section: "A", attendance: 71.8, issue: "Attendance < 75% in CS501" },
    { name: "Vikram Malhotra", usn: "1NT23CS005", section: "B", attendance: 64.2, issue: "Chronic Absenteeism (64.2%)" },
    { name: "Sneha Patil", usn: "1NT23CS012", section: "A", attendance: 73.5, issue: "Missed 3 consecutive lectures" },
  ];

  return (
    <div className="space-y-5 animate-fade-in font-sans">
      {/* Faculty Profile Header */}
      <div className="p-4 sm:p-5 bg-surface border border-neutral-200 border-t-[3px] border-t-brand-700 rounded-[10px] shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Avatar
            src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80"
            name={facultyInfo.name}
            size="xl"
            tone="brand"
            shape="control"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-semibold text-neutral-900 tracking-tight">
                {facultyInfo.name}
              </h1>
              <Badge variant="success" size="sm" dot>
                Active Faculty
              </Badge>
            </div>
            <p className="text-xs text-neutral-600 mt-0.5 leading-snug">
              {facultyInfo.designation} • Emp ID: <span className="font-mono text-[11px] font-semibold text-neutral-900 whitespace-nowrap">{facultyInfo.empId}</span>
            </p>
            <p className="text-[11px] text-neutral-500 mt-0.5">
              Department of {facultyInfo.department} • Room CS-310
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/leaves">
            <Button variant="secondary" size="sm">
              Apply Leave
            </Button>
          </Link>
          <Link href="/attendance">
            <Button variant="primary" size="sm" icon={CalendarCheck}>
              Mark Attendance
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Core Operational Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              Classes Today
            </span>
            <BookOpen className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            {facultyInfo.classesToday} Sessions
          </p>
          <span className="text-[11px] text-warning font-medium block mt-auto pt-1">1 Session Pending Mark</span>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              Assigned Students
            </span>
            <Users className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            {facultyInfo.assignedStudents} Students
          </p>
          <span className="text-[11px] text-neutral-500 font-medium block mt-auto pt-1">Semester V (Sec A &amp; B)</span>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              Avg Attendance Rate
            </span>
            <CalendarCheck className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            {facultyInfo.avgAttendance}%
          </p>
          <span className="text-[11px] text-success font-medium block mt-auto pt-1">Above 85% Institute Benchmark</span>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              Weekly Workload
            </span>
            <Clock className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            {facultyInfo.teachingHours} Hours
          </p>
          <span className="text-[11px] text-neutral-500 font-medium block mt-auto pt-1">AICTE Guideline: 16 hrs</span>
        </div>
      </div>

      {/* Compensation & Salary Ledger Summary */}
      {facultySalary && (
        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[6px] bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-700 shrink-0">
              <CreditCard strokeWidth={1.5} className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-neutral-900">
                  {facultySalary.month} Payroll Disbursed
                </span>
                <Badge variant="success" size="sm">
                  ₹{facultySalary.netSalary.toLocaleString("en-IN")} Credited
                </Badge>
              </div>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                Gross: ₹{facultySalary.grossSalary.toLocaleString("en-IN")} • Deductions: ₹{facultySalary.totalDeductions.toLocaleString("en-IN")} • Credited to SBI ({facultySalary.accountMasked})
              </p>
            </div>
          </div>
          <Link href="/salary" className="shrink-0">
            <Button variant="secondary" size="xs">
              View Payslip
            </Button>
          </Link>
        </div>
      )}

      {/* Main Grid: Today's Classes & Students Requiring Attention */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Today's Classes & Attendance Recording */}
        <div className="lg:col-span-7 bg-surface border border-neutral-200 rounded-[10px] shadow-card flex flex-col">
          <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-neutral-900">
                Assigned lectures &amp; labs today
              </h2>
              <p className="text-[11px] text-neutral-500 mt-0.5">Record attendance and track curriculum progression</p>
            </div>
            <Badge variant="neutral" size="sm">
              Today
            </Badge>
          </div>

          <div className="divide-y divide-neutral-200 flex-1">
            {todayClasses.map((cls) => (
              <div key={cls.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-row-hover transition-colors">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xs font-semibold text-neutral-900">{cls.subject}</h3>
                    <span className="font-mono text-[11px] text-neutral-500">({cls.code})</span>
                    <Badge variant={cls.attendanceMarked ? "success" : "warning"} size="sm">
                      {cls.attendanceMarked ? "Marked" : "Pending"}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    {cls.semester} • {cls.section} • <span className="font-medium text-neutral-700">{cls.room}</span>
                  </p>
                  <p className="text-[11px] font-mono text-neutral-700 mt-0.5 tabular-nums">
                    {cls.time}
                  </p>
                </div>

                <Link href="/attendance" className="shrink-0">
                  <Button
                    variant={cls.attendanceMarked ? "secondary" : "primary"}
                    size="xs"
                    icon={CalendarCheck}
                  >
                    {cls.attendanceMarked ? "Update Attendance" : "Mark Attendance"}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Right: At-Risk Students Requiring Mentoring */}
        <div className="lg:col-span-5 bg-surface border border-neutral-200 rounded-[10px] shadow-card flex flex-col">
          <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-neutral-900">
                Students requiring intervention
              </h2>
              <p className="text-[11px] text-neutral-500 mt-0.5">Shortage warnings &amp; counseling queue</p>
            </div>
            <Badge variant="danger" size="sm">
              {studentsAtRisk.length} Alerts
            </Badge>
          </div>

          <div className="divide-y divide-neutral-200 flex-1">
            {studentsAtRisk.map((stu) => (
              <div key={stu.usn} className="p-3.5 flex items-start justify-between gap-3 hover:bg-row-hover transition-colors">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-neutral-900">{stu.name}</span>
                    <span className="text-[11px] font-mono text-neutral-500">({stu.usn})</span>
                  </div>
                  <p className="text-[11px] text-danger font-medium mt-0.5">{stu.issue}</p>
                </div>
                <Link href="/mentoring" className="shrink-0 mt-0.5">
                  <Button variant="secondary" size="xs">
                    Log Counseling
                  </Button>
                </Link>
              </div>
            ))}
          </div>

          <div className="p-3 border-t border-neutral-200 bg-surface-subtle">
            <Link href="/mentoring" className="block">
              <Button variant="secondary" size="xs" className="w-full">
                Open Mentorship Records
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Row 3: Department Workflows */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-neutral-900 mb-1.5">
              <Award strokeWidth={1.5} className="w-4 h-4 text-brand-600" />
              <h3 className="font-semibold text-xs text-neutral-900">Continuous Internal Evaluation (CIE)</h3>
            </div>
            <p className="text-[11px] text-neutral-500 leading-relaxed">
              Record internal test marks, lab continuous assessment scores, and assignments for CS501.
            </p>
          </div>
          <Link href="/exams" className="mt-3">
            <Button variant="secondary" size="xs" className="w-full">
              Enter Marks Ledger
            </Button>
          </Link>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-neutral-900 mb-1.5">
              <FileText strokeWidth={1.5} className="w-4 h-4 text-brand-600" />
              <h3 className="font-semibold text-xs text-neutral-900">Course Assignments</h3>
            </div>
            <p className="text-[11px] text-neutral-500 leading-relaxed">
              Publish lab programming problems, set submission deadlines, and evaluate student code submissions.
            </p>
          </div>
          <Link href="/assignments" className="mt-3">
            <Button variant="secondary" size="xs" className="w-full">
              Manage Assignments
            </Button>
          </Link>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-neutral-900 mb-1.5">
              <BookOpen strokeWidth={1.5} className="w-4 h-4 text-brand-600" />
              <h3 className="font-semibold text-xs text-neutral-900">Study Repository &amp; Handouts</h3>
            </div>
            <p className="text-[11px] text-neutral-500 leading-relaxed">
              Upload unit-wise lecture presentations, lab manuals, and previous year university question banks.
            </p>
          </div>
          <Link href="/notes" className="mt-3">
            <Button variant="secondary" size="xs" className="w-full">
              Upload Materials
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
