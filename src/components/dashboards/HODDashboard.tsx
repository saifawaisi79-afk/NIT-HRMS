"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CreditCard,
  Receipt,
  ChevronRight,
  BarChart3,
  AlertTriangle,
  Users,
  UserCheck,
  ClipboardList,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";

export default function HODDashboard() {
  const {
    department,
    facultyList,
    studentList,
    leaves,
    updateLeaveStatus,
    workload,
  } = useDepartment();

  const [facultyFilter, setFacultyFilter] = useState<string>("All");

  const filteredFaculty = facultyList.filter((f) => {
    if (facultyFilter === "All") return true;
    return f.designation === facultyFilter;
  });

  const pendingLeaves = leaves.filter((l) => l.status === "Pending");
  const studentsAtRisk = studentList.filter((s) => s.status === "At Risk" || s.attendanceRate < 75);

  return (
    <div className="space-y-5 animate-fade-in font-sans">
      {/* Executive Department Header */}
      <div className="p-4 sm:p-5 bg-surface border border-neutral-200 border-t-[3px] border-t-brand-700 rounded-[10px] shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-semibold text-neutral-900 tracking-tight">
              Department Executive Console
            </h1>
            <Badge variant="brand" size="sm">
              Head of Department
            </Badge>
          </div>
          <p className="text-xs text-neutral-600 mt-0.5">
            Dr. Ramesh Kumar • Professor &amp; Head, Computer Science &amp; Engineering
          </p>
          <p className="text-[11px] text-neutral-500 mt-0.5">
            Department Code: {department.code} • Academic Session: {department.academicYear} (Odd Sem)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/timetable">
            <Button variant="secondary" size="sm" icon={CalendarDays}>
              Timetable Matrix
            </Button>
          </Link>
          <Link href="/reports">
            <Button variant="primary" size="sm" icon={BarChart3}>
              NBA / NAAC Audit Reports
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Core Department Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              Department Students
            </span>
            <Users className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            {department.totalStudents} Enrolled
          </p>
          <span className="text-[11px] text-neutral-500 font-medium block mt-auto pt-1">Faculty Ratio 1:22</span>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              Faculty Strength
            </span>
            <UserCheck className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            {department.totalFaculty} Faculty
          </p>
          <span className="text-[11px] text-success font-medium block mt-auto pt-1">32 of 34 Present Today</span>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              Student Attendance Avg
            </span>
            <BarChart3 className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            {department.avgAttendance}%
          </p>
          <span className="text-[11px] text-success font-medium block mt-auto pt-1">Target &gt;80% Achieved</span>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              Pending Sanctions
            </span>
            <ClipboardList className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            {pendingLeaves.length} Requests
          </p>
          <span className="text-[11px] text-warning font-medium block mt-auto pt-1">Requires HOD Approval</span>
        </div>
      </div>

      {/* Financial Overview: Faculty Payroll & Student Fee Clearance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-[6px] bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-700 shrink-0">
              <CreditCard strokeWidth={1.5} className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-neutral-900">Faculty Payroll &amp; Compensation</span>
                <Badge variant="neutral" size="sm">₹58.4L / mo</Badge>
              </div>
              <p className="text-[11px] text-neutral-500 mt-0.5">34 CSE Faculty Members • 32 Disbursed</p>
            </div>
          </div>
          <Link href="/salary" className="shrink-0 self-start sm:self-auto">
            <Button variant="secondary" size="xs">
              View Payroll
            </Button>
          </Link>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-[6px] bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-700 shrink-0">
              <Receipt strokeWidth={1.5} className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-neutral-900">Student Fee Clearance</span>
                <Badge variant="success" size="sm">84.4% Cleared</Badge>
              </div>
              <p className="text-[11px] text-neutral-500 mt-0.5">631 of 748 Students Cleared for CIE-1</p>
            </div>
          </div>
          <Link href="/fees" className="shrink-0 self-start sm:self-auto">
            <Button variant="secondary" size="xs">
              Manage Dues
            </Button>
          </Link>
        </div>
      </div>

      {/* Main Grid: Faculty Workload Matrix & Leave Approvals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Faculty Workload */}
        <div className="lg:col-span-8 bg-surface border border-neutral-200 rounded-[10px] shadow-card flex flex-col overflow-hidden">
          <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-neutral-900">
                Faculty teaching allocation
              </h2>
              <p className="text-[11px] text-neutral-500 mt-0.5">Weekly hours &amp; AICTE 16h teaching norm status</p>
            </div>
            <Link href="/workload" className="text-xs font-medium text-brand-600 hover:text-brand-700 hover:underline flex items-center gap-1">
              <span>Workload Matrix</span>
              <ChevronRight strokeWidth={1.5} className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-surface-subtle border-b border-neutral-200 text-neutral-500 text-[11px] font-semibold uppercase tracking-[0.06em]">
                <tr>
                  <th className="py-2.5 px-3.5">Faculty</th>
                  <th className="py-2.5 px-3.5">Designation</th>
                  <th className="py-2.5 px-3.5">Assigned Courses</th>
                  <th className="py-2.5 px-3.5 text-center">Hours/Wk</th>
                  <th className="py-2.5 px-3.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 font-normal">
                {workload.slice(0, 5).map((w) => (
                  <tr key={w.id} className="h-11 hover:bg-row-hover transition-colors">
                    <td className="py-2.5 px-3.5 font-medium text-neutral-900">{w.facultyName}</td>
                    <td className="py-2.5 px-3.5 text-neutral-600">{w.designation}</td>
                    <td className="py-2.5 px-3.5 text-neutral-600">{w.subjects.join(", ")}</td>
                    <td className="py-2.5 px-3.5 text-center font-mono font-medium text-neutral-900 tabular-nums">{w.weeklyHours}h</td>
                    <td className="py-2.5 px-3.5 text-right">
                      <Badge
                        variant={w.status === "Overloaded" ? "danger" : w.status === "Underloaded" ? "warning" : "success"}
                        size="sm"
                      >
                        {w.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Leave Approvals Queue */}
        <div className="lg:col-span-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card flex flex-col">
          <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-neutral-900">
                Leave approvals
              </h2>
              <p className="text-[11px] text-neutral-500 mt-0.5">{pendingLeaves.length} pending HOD sanction</p>
            </div>
            <Link href="/leaves" className="text-xs font-medium text-brand-600 hover:text-brand-700 hover:underline">
              All Leaves
            </Link>
          </div>

          <div className="flex-1 p-3 space-y-2.5">
            {pendingLeaves.slice(0, 3).map((l) => (
              <div key={l.id} className="p-3 rounded-[6px] bg-surface-subtle border border-neutral-200 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-neutral-900">{l.applicantName}</span>
                  <Badge variant="neutral" size="sm">{l.leaveType}</Badge>
                </div>
                <p className="text-[11px] text-neutral-600 line-clamp-2">
                  &ldquo;{l.reason}&rdquo; ({l.days} days: {l.startDate} to {l.endDate})
                </p>
                <div className="flex items-center justify-end gap-1.5 pt-1">
                  <Button
                    size="xs"
                    variant="secondary"
                    onClick={() => updateLeaveStatus(l.id, "Rejected", "Declined due to lecture coverage")}
                  >
                    Reject
                  </Button>
                  <Button
                    size="xs"
                    variant="primary"
                    onClick={() => updateLeaveStatus(l.id, "Approved", "Sanctioned by HOD")}
                  >
                    Approve
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Faculty Registry with Designation Filter */}
      <div className="bg-surface border border-neutral-200 rounded-[10px] shadow-card overflow-hidden">
        <div className="p-4 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-neutral-900">
              Department faculty registry
            </h2>
            <p className="text-[11px] text-neutral-500 mt-0.5">Faculty teaching staff &amp; specialization overview</p>
          </div>

          <div className="flex items-center gap-1 bg-neutral-100 p-0.5 rounded-[6px] border border-neutral-200 flex-wrap text-xs">
            {["All", "Professor", "Associate Professor", "Assistant Professor", "Guest Faculty"].map((desig) => (
              <button
                key={desig}
                onClick={() => setFacultyFilter(desig)}
                className={`px-2.5 py-1 rounded-[5px] text-xs transition-colors duration-150 whitespace-nowrap ${facultyFilter === desig
                  ? "bg-surface text-brand-700 font-semibold border border-neutral-200"
                  : "text-neutral-600 hover:text-neutral-900"
                  }`}
              >
                {desig}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-surface-subtle border-b border-neutral-200 text-neutral-500 text-[11px] font-semibold uppercase tracking-[0.06em]">
              <tr>
                <th className="py-2.5 px-3.5">Faculty</th>
                <th className="py-2.5 px-3.5">Emp ID</th>
                <th className="py-2.5 px-3.5">Designation</th>
                <th className="py-2.5 px-3.5">Experience</th>
                <th className="py-2.5 px-3.5">Assigned Courses</th>
                <th className="py-2.5 px-3.5 text-right">Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 font-normal">
              {filteredFaculty.slice(0, 6).map((f) => (
                <tr key={f.id} className="h-11 hover:bg-row-hover transition-colors">
                  <td className="py-2.5 px-3.5">
                    <div className="flex items-center gap-2.5">
                      <Avatar src={f.avatar} name={f.name} size="xs" shape="control" />
                      <div>
                        <p className="font-medium text-neutral-900">{f.name}</p>
                        <p className="text-[10px] text-neutral-500">{f.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 px-3.5 font-mono text-neutral-600 text-[11px] whitespace-nowrap">{f.empId}</td>
                  <td className="py-2.5 px-3.5 text-neutral-700">{f.designation}</td>
                  <td className="py-2.5 px-3.5 text-neutral-600 tabular-nums whitespace-nowrap">{f.experienceYears} Years</td>
                  <td className="py-2.5 px-3.5 text-neutral-600">{f.subjects.join(", ")}</td>
                  <td className="py-2.5 px-3.5 text-right font-mono font-medium text-success tabular-nums">{f.attendanceRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Row 4: Students At Risk Monitor */}
      <div className="bg-surface border border-neutral-200 rounded-[10px] shadow-card overflow-hidden">
        <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle strokeWidth={1.5} className="w-4 h-4 text-warning" />
            <div>
              <h2 className="text-sm font-semibold text-neutral-900">
                Students requiring academic intervention
              </h2>
              <p className="text-[11px] text-neutral-500 mt-0.5">Students flagged for attendance &lt;75% or active backlogs</p>
            </div>
          </div>
          <Link href="/mentoring" className="text-xs font-medium text-brand-600 hover:text-brand-700 hover:underline">
            Open Mentoring Console
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-surface-subtle border-b border-neutral-200 text-neutral-500 text-[11px] font-semibold uppercase tracking-[0.06em]">
              <tr>
                <th className="py-2.5 px-3.5">Student</th>
                <th className="py-2.5 px-3.5">USN</th>
                <th className="py-2.5 px-3.5">Semester</th>
                <th className="py-2.5 px-3.5 text-center">Attendance</th>
                <th className="py-2.5 px-3.5 text-center">CGPA</th>
                <th className="py-2.5 px-3.5 text-center">Backlogs</th>
                <th className="py-2.5 px-3.5 text-right">Academic Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 font-normal">
              {studentsAtRisk.slice(0, 4).map((s) => (
                <tr key={s.id} className="h-11 hover:bg-row-hover transition-colors">
                  <td className="py-2.5 px-3.5 font-medium text-neutral-900">{s.name}</td>
                  <td className="py-2.5 px-3.5 font-mono text-neutral-600 text-[11px]">{s.usn}</td>
                  <td className="py-2.5 px-3.5 text-neutral-600">Sem {s.semester} ({s.section})</td>
                  <td className="py-2.5 px-3.5 text-center font-mono font-medium text-danger tabular-nums">{s.attendanceRate}%</td>
                  <td className="py-2.5 px-3.5 text-center font-mono font-medium text-neutral-900 tabular-nums">{s.cgpa}</td>
                  <td className="py-2.5 px-3.5 text-center font-mono tabular-nums text-neutral-700">{s.backlogs}</td>
                  <td className="py-2.5 px-3.5 text-right">
                    <Badge variant="danger" size="sm">
                      Attendance Shortage
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
