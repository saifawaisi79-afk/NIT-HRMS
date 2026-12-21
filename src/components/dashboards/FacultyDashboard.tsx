"use client";

import React from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Clock,
  CreditCard,
  ChevronRight,
  Users,
  AlertTriangle,
  FilePenLine,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { formatINR } from "@/lib/tokens";
import {
  Avatar,
  Button,
  StatusDot,
  StatCard,
  StaggerGroup,
  StaggerItem,
  CountUpNumber,
} from "@/components/ui";

export default function FacultyDashboard() {
  const { salaries, assignments, leaves } = useDepartment();

  const facultySalary =
    salaries.find((s) => s.empId === "CSE-FAC-002" || s.facultyName.toLowerCase().includes("priya")) ||
    salaries[0];

  const today = new Date();
  const hour = today.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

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
    { name: "Rohan Verma", usn: "1NT23CS003", section: "A", attendance: 71.8, issue: "3.2% below CS501 cutoff" },
    { name: "Vikram Malhotra", usn: "1NT23CS005", section: "B", attendance: 64.2, issue: "Requires parent counseling notice" },
    { name: "Sneha Patil", usn: "1NT23CS012", section: "A", attendance: 73.5, issue: "Missed 3 consecutive lectures" },
  ];

  const pendingStudentLeaves = leaves.filter((l) => l.status === "Pending" && l.applicantType === "Student").length;

  return (
    <StaggerGroup className="space-y-6">
      {/* 1. Faculty Editorial Hero */}
      <StaggerItem>
        <section className="rounded-[18px] bg-surface-raised hero-mesh hero-grain shadow-bento p-5 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start gap-4 min-w-0">
              <Avatar
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80"
                name={facultyInfo.name}
                size="xl"
                tone="brand"
                shape="control"
              />
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600">
                  <StatusDot label="Active Faculty" variant="success" />
                  <span className="text-neutral-300">·</span>
                  <span className="font-mono text-[11px] font-medium text-neutral-800 whitespace-nowrap">
                    {facultyInfo.empId}
                  </span>
                  <span className="text-neutral-300">·</span>
                  <span>Room CS-310</span>
                </div>
                <h1 className="hero-title">{greeting}, {facultyInfo.name}.</h1>
                <p className="text-[13px] text-neutral-600">
                  {facultyInfo.designation} · Department of {facultyInfo.department}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 self-start lg:self-center">
              <Link href="/leaves">
                <Button variant="secondary" size="sm">
                  Apply Leave
                </Button>
              </Link>
              <Link href="/attendance">
                <Button variant="primary" size="sm" leftIcon={<CalendarCheck className="w-3.5 h-3.5" />}>
                  Mark Attendance
                </Button>
              </Link>
            </div>
          </div>

          {/* Inline Telemetry Bar */}
          <div className="mt-6 pt-4 border-t border-border-subtle grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <span className="overline-label">Today&apos;s Classes</span>
              <p className="font-serif text-2xl font-medium text-neutral-900 mt-0.5 tabular-nums">
                <CountUpNumber value={facultyInfo.classesToday} suffix=" Sessions" />
              </p>
              <span className="text-[11px] text-warning font-medium">2 registers pending</span>
            </div>
            <div>
              <span className="overline-label">Cohort Assigned</span>
              <p className="font-serif text-2xl font-medium text-neutral-900 mt-0.5 tabular-nums">
                <CountUpNumber value={facultyInfo.assignedStudents} suffix=" Students" />
              </p>
              <span className="text-[11px] text-neutral-500">Sem V (Sections A &amp; B)</span>
            </div>
            <div>
              <span className="overline-label">Class Attendance</span>
              <p className="font-serif text-2xl font-medium text-neutral-900 mt-0.5 tabular-nums">
                <CountUpNumber value={facultyInfo.avgAttendance} decimals={1} suffix="%" />
              </p>
              <span className="text-[11px] text-success font-medium">+3.4% above benchmark</span>
            </div>
            <div>
              <span className="overline-label">Teaching Load</span>
              <p className="font-serif text-2xl font-medium text-neutral-900 mt-0.5 tabular-nums">
                <CountUpNumber value={facultyInfo.teachingHours} suffix=" hrs/wk" />
              </p>
              <span className="text-[11px] text-neutral-500">AICTE Norm: 16 hrs</span>
            </div>
          </div>
        </section>
      </StaggerItem>

      {/* 2. Main Asymmetric Grid */}
      <StaggerItem className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 7: Assigned Sessions & Register Links */}
        <div className="lg:col-span-7 space-y-5">
          <section className="bento-card p-5 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
              <div>
                <span className="overline-label">Daily Roster</span>
                <h2 className="text-base font-serif font-medium text-neutral-900 mt-0.5">
                  Assigned Lectures &amp; Labs
                </h2>
              </div>
              <Link href="/timetable" className="text-xs font-medium text-brand-700 hover:underline">
                Full Schedule →
              </Link>
            </div>

            <div className="divide-y divide-border-subtle">
              {todayClasses.map((cls) => (
                <div
                  key={cls.id}
                  className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-[6px] bg-surface-subtle font-mono text-xs font-semibold text-neutral-700 flex items-center justify-center shrink-0">
                      P{cls.period}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link
                          href={`/subjects/${cls.code}`}
                          className="text-[13px] font-medium text-neutral-900 hover:text-brand-700 hover:underline"
                        >
                          {cls.subject}
                        </Link>
                        <span className="font-mono text-[11px] text-neutral-500">{cls.code}</span>
                      </div>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {cls.semester} · {cls.section} · {cls.room}
                      </p>
                      <p className="text-[11px] font-mono text-neutral-500 mt-0.5 tabular-nums">
                        {cls.time}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-start sm:self-center">
                    <StatusDot
                      label={cls.attendanceMarked ? "Marked" : "Pending"}
                      variant={cls.attendanceMarked ? "success" : "warning"}
                    />
                    <Link href="/attendance">
                      <Button variant={cls.attendanceMarked ? "secondary" : "primary"} size="xs">
                        {cls.attendanceMarked ? "View Log" : "Mark Register"}
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* At-Risk Mentee Watch */}
          <section className="bento-card p-5 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
              <div>
                <span className="overline-label">Mentoring Queue</span>
                <h2 className="text-base font-serif font-medium text-neutral-900 mt-0.5">
                  Students Below 75% Cutoff
                </h2>
              </div>
              <Link href="/mentoring" className="text-xs font-medium text-brand-700 hover:underline">
                Counseling Logs →
              </Link>
            </div>

            <div className="divide-y divide-border-subtle">
              {studentsAtRisk.map((s) => (
                <div key={s.usn} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <AlertTriangle className="w-4 h-4 text-danger shrink-0" strokeWidth={1.6} />
                    <div className="min-w-0">
                      <p className="font-medium text-neutral-900 truncate">
                        {s.name}{" "}
                        <span className="font-mono text-[11px] text-neutral-500">({s.usn})</span>
                      </p>
                      <p className="text-[11px] text-neutral-500 truncate">{s.issue}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono font-semibold text-danger tabular-nums">
                      {s.attendance}%
                    </span>
                    <Link href="/mentoring">
                      <Button variant="secondary" size="xs">
                        Log Note
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right 5: Workload, Evaluation Queue & Payroll Actionable Cards */}
        <div className="lg:col-span-5 space-y-5">
          {facultySalary && (
            <StatCard
              variant="actionable"
              label={`${facultySalary.month} Disbursed Pay`}
              value={<CountUpNumber value={facultySalary.netSalary} prefix="₹" indianFormat />}
              trend={{
                label: `Gross ${formatINR(facultySalary.grossSalary)} · SBI (${facultySalary.accountMasked})`,
                tone: "success",
              }}
              icon={<CreditCard className="w-4 h-4" />}
              action={
                <Link href="/salary">
                  <Button variant="secondary" size="xs">
                    View Payslip
                  </Button>
                </Link>
              }
            />
          )}

          <div className="bento-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-brand-700" strokeWidth={1.6} />
                <h3 className="text-sm font-semibold text-neutral-900">Academic Operations</h3>
              </div>
              <span className="font-mono text-[11px] text-neutral-500">Sem V</span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-[10px] bg-surface-subtle hover:bg-row-hover transition-colors duration-150">
                <div className="flex items-center gap-2.5">
                  <FilePenLine className="w-4 h-4 text-neutral-500" />
                  <div>
                    <p className="font-medium text-neutral-900">CIE-1 Marks &amp; Assignments</p>
                    <p className="text-[11px] text-neutral-500">
                      {assignments.length} active problem sets awaiting grading
                    </p>
                  </div>
                </div>
                <Link href="/assignments" className="text-brand-700 font-medium hover:underline">
                  Grade <ChevronRight className="w-3.5 h-3.5 inline" />
                </Link>
              </div>

              <div className="flex items-center justify-between p-3 rounded-[10px] bg-surface-subtle hover:bg-row-hover transition-colors duration-150">
                <div className="flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-neutral-500" />
                  <div>
                    <p className="font-medium text-neutral-900">Student Leave &amp; OD Queue</p>
                    <p className="text-[11px] text-neutral-500">
                      {pendingStudentLeaves} medical / duty slips submitted
                    </p>
                  </div>
                </div>
                <Link href="/leaves" className="text-brand-700 font-medium hover:underline">
                  Review <ChevronRight className="w-3.5 h-3.5 inline" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </StaggerItem>
    </StaggerGroup>
  );
}
