"use client";

import React from "react";
import Link from "next/link";
import {
  CalendarCheck,
  AlertTriangle,
  ChevronRight,
  Download,
  Award,
  BookOpen,
  IndianRupee,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Avatar } from "@/components/ui/Avatar";
import { TOKENS } from "@/lib/tokens";

export default function StudentDashboard() {
  const { notices, assignments, fees } = useDepartment();

  const studentFee =
    fees.find((f) => f.usn === "1NT23CS042" || f.studentName.toLowerCase().includes("saif")) || fees[0];
  const isFeeCleared = studentFee ? studentFee.pendingAmount === 0 : false;

  // Real-date calculation for fee overdue status
  const feeDueDate = studentFee ? new Date(studentFee.dueDate) : new Date("2026-09-30");
  const today = new Date();
  const isOverdue = !isFeeCleared && today > feeDueDate;
  const overdueDays = Math.max(1, Math.floor((today.getTime() - feeDueDate.getTime()) / (1000 * 60 * 60 * 24)));

  // Day name derived dynamically from current date
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const currentDayName = dayNames[today.getDay()] || "Tuesday";

  const studentInfo = {
    name: "Saif Awaisi",
    usn: "1NT23CS042",
    semester: "Semester V",
    section: "Section A",
    academicYear: "2026–27",
    program: "B.Tech Computer Science & Engineering",
    cgpa: 8.92,
    overallAttendance: 86.4,
  };

  const subjectAttendance = [
    { code: "CS501", name: "Database Management Systems", faculty: "Dr. Priya Sharma", percentage: 84.4, classesHeld: 32, attended: 27 },
    { code: "CS502", name: "Operating Systems Principles", faculty: "Prof. Rajesh K.", percentage: 75.8, classesHeld: 33, attended: 25 },
    { code: "CS503", name: "Computer Networks", faculty: "Prof. Amit Deshmukh", percentage: 93.8, classesHeld: 32, attended: 30 },
    { code: "CS301", name: "Data Structures & Algorithms", faculty: "Prof. Ananya Roy", percentage: 90.6, classesHeld: 32, attended: 29 },
  ];

  const todayClasses = [
    { period: 1, time: "09:00 AM – 10:00 AM", code: "CS301", name: "Data Structures & Algorithms", faculty: "Prof. Ananya Roy", room: "Room CS-201", type: "Lecture", isCurrent: false },
    { period: 2, time: "10:00 AM – 11:00 AM", code: "CS501", name: "Database Management Systems", faculty: "Dr. Priya Sharma", room: "Room CS-202", type: "Lecture", isCurrent: false },
    { period: 3, time: "11:15 AM – 12:15 PM", code: "CS503", name: "Computer Networks", faculty: "Prof. Amit Deshmukh", room: "Room CS-201", type: "Lecture", isCurrent: true }, // Highlight ongoing class
    { period: 4, time: "02:00 PM – 04:00 PM", code: "CS505L", name: "Operating Systems & Networks Lab", faculty: "Prof. Rajesh K.", room: "Computing Lab 3", type: "Practical", isCurrent: false },
  ];

  return (
    <div className="space-y-5 animate-fade-in font-sans">
      {/* Institutional Student Header */}
      <div className="p-4 sm:p-5 bg-surface border border-neutral-200 border-t-[3px] border-t-brand-700 rounded-[10px] shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Avatar
            src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80"
            name={studentInfo.name}
            size="xl"
            tone="brand"
            shape="control"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-semibold text-neutral-900 tracking-tight">
                {studentInfo.name}
              </h1>
              <Badge variant="success" size="sm" dot>
                Enrolled Active
              </Badge>
            </div>
            <p className="text-xs text-neutral-600 mt-0.5 leading-snug">
              Roll No / USN: <span className="font-mono text-[11px] font-semibold text-neutral-900 whitespace-nowrap">{studentInfo.usn}</span> • {studentInfo.program}
            </p>
            <p className="text-[11px] text-neutral-500 mt-0.5 leading-snug">
              {studentInfo.semester} ({studentInfo.section}) • Academic Session:{" "}
              <span className="whitespace-nowrap">{studentInfo.academicYear}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/documents">
            <Button variant="secondary" size="sm" icon={Download}>
              ID Card
            </Button>
          </Link>
          <Link href="/attendance">
            <Button variant="primary" size="sm" icon={CalendarCheck}>
              Attendance Sheet
            </Button>
          </Link>
        </div>
      </div>

      {/* Attendance Compliance Warning Notice with 3px left accent border */}
      <div className="p-3.5 rounded-[10px] bg-warning-bg border border-warning-border border-l-[3px] border-l-warning-solid flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-warning">
        <div className="flex items-start gap-2.5">
          <AlertTriangle strokeWidth={1.5} className="w-4 h-4 text-warning shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-neutral-900">Attendance Shortage Alert: </span>
            <span className="text-warning">
              Your attendance in <strong>CS502: Operating Systems Principles</strong> is at <span className="tabular-nums font-mono font-semibold">75.8%</span> (mandatory AICTE cutoff is {TOKENS.thresholds.attendance.cutoff.toFixed(1)}%). Missing one lecture may lead to exam debarment.
            </span>
          </div>
        </div>
        <Link href="/leaves" className="shrink-0">
          <Button variant="primary" size="xs">
            Submit On-Duty / Medical Slip
          </Button>
        </Link>
      </div>

      {/* 4 Information-Dense Academic Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              Overall Attendance
            </span>
            <CalendarCheck className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            {studentInfo.overallAttendance}%
          </p>
          <span className="text-[11px] text-success font-medium block mt-auto pt-1">Eligible for CIE-1</span>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              Cumulative CGPA
            </span>
            <Award className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            {studentInfo.cgpa}
          </p>
          <span className="text-[11px] text-neutral-500 font-medium block mt-auto pt-1">Rank 4 in Section A</span>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              Course Credits
            </span>
            <BookOpen className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            24 Credits
          </p>
          <span className="text-[11px] text-neutral-500 font-medium block mt-auto pt-1">6 Registered Courses</span>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              Semester Fee Dues
            </span>
            <IndianRupee className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            {isFeeCleared ? "₹0" : `₹${studentFee.pendingAmount.toLocaleString("en-IN")}`}
          </p>
          <span className={`text-[11px] font-medium block mt-auto pt-1 ${isFeeCleared ? "text-success" : isOverdue ? "text-danger" : "text-warning"}`}>
            {isFeeCleared ? "Clearance Approved" : isOverdue ? `Overdue by ${overdueDays} days` : `Due ${studentFee.dueDate}`}
          </span>
        </div>
      </div>

      {/* Main Grid: Today's Classes & Subject Attendance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Today's Class Schedule */}
        <div className="lg:col-span-7 bg-surface border border-neutral-200 rounded-[10px] shadow-card flex flex-col">
          <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-neutral-900">
                Today&apos;s class schedule
              </h2>
              <p className="text-[11px] text-neutral-500 mt-0.5">{currentDayName} Timetable • Semester V Section A</p>
            </div>
            <Link href="/timetable" className="text-xs font-medium text-brand-600 hover:text-brand-700 hover:underline flex items-center gap-1">
              <span>Full Matrix</span>
              <ChevronRight strokeWidth={1.5} className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-neutral-200 flex-1 p-1">
            {todayClasses.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  title="No classes scheduled for today"
                  description="Enjoy your study break or consult the full weekly matrix."
                  actionLabel="View Full Matrix"
                  action={{
                    label: "View Full Matrix",
                    onClick: () => window.location.assign("/timetable"),
                  }}
                />
              </div>
            ) : (
              todayClasses.map((cls) => (
                <div
                  key={cls.period}
                  className={`p-3 flex items-start justify-between gap-3 rounded-[6px] transition-colors duration-150 ${
                    cls.isCurrent
                      ? "bg-brand-50 border border-brand-100"
                      : "hover:bg-row-hover"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-[6px] border border-neutral-200 bg-neutral-100 text-neutral-700 font-mono text-xs flex items-center justify-center shrink-0">
                      P{cls.period}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="text-xs font-medium text-neutral-900">{cls.name}</h3>
                        <span className="font-mono text-[11px] text-neutral-500">({cls.code})</span>
                        {cls.isCurrent && (
                          <Badge variant="brand" size="sm">
                            Now
                          </Badge>
                        )}
                      </div>
                      <p className="text-[11px] text-neutral-500 mt-0.5">
                        {cls.faculty} • <span className="font-medium text-neutral-700">{cls.room}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-mono font-medium text-neutral-700 block tabular-nums">{cls.time}</span>
                    <Badge variant="neutral" size="sm" className="mt-1">
                      {cls.type}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Subject Attendance Breakdown */}
        <div className="lg:col-span-5 bg-surface border border-neutral-200 rounded-[10px] shadow-card flex flex-col">
          <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-neutral-900">
                Course attendance breakdown
              </h2>
              <p className="text-[11px] text-neutral-500 mt-0.5">Mandatory cutoff: {TOKENS.thresholds.attendance.cutoff.toFixed(1)}% per course</p>
            </div>
            <Badge variant="neutral" size="sm">
              Odd Sem 2026
            </Badge>
          </div>

          <div className="p-4 space-y-4 flex-1">
            {subjectAttendance.map((sub) => {
              const isAtRisk = sub.percentage < TOKENS.thresholds.attendance.cutoff;
              const isWatch = sub.percentage >= TOKENS.thresholds.attendance.cutoff && sub.percentage < TOKENS.thresholds.attendance.healthy;
              const statusText = isAtRisk ? "At Risk (<75%)" : isWatch ? "Watch (75–85%)" : "On Track";
              const badgeVariant = isAtRisk ? "danger" : isWatch ? "warning" : "success";
              const barColor = isAtRisk ? "bg-danger-solid" : isWatch ? "bg-warning-solid" : "bg-success-solid";
              const textColor = isAtRisk ? "text-danger" : isWatch ? "text-warning" : "text-success";

              return (
                <div key={sub.code} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-neutral-900">
                      {sub.name} <span className="text-neutral-500 font-mono text-[11px]">({sub.code})</span>
                    </span>
                    <span className={`font-mono text-xs font-semibold tabular-nums ${textColor}`}>
                      {sub.percentage}%
                    </span>
                  </div>

                  {/* Progress bar with tick marker at 75% cutoff */}
                  <div className="relative w-full h-2 rounded-full bg-neutral-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${sub.percentage}%` }}
                    />
                    {/* Tick marker at exactly 75% */}
                    <div
                      className="absolute top-0 bottom-0 w-[1.5px] bg-neutral-500 z-10"
                      style={{ left: "75%" }}
                      title="75% Mandatory AICTE Cutoff"
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-neutral-500">
                    <span className="tabular-nums">{sub.attended} of {sub.classesHeld} classes attended</span>
                    <Badge variant={badgeVariant} size="sm">
                      {statusText}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 border-t border-neutral-200 bg-surface-subtle">
            <Link href="/leaves" className="block">
              <Button variant="secondary" size="xs" className="w-full">
                Apply for Medical / On-Duty Exemption
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Row 3: Pending Coursework & Circulars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Pending Assignments */}
        <div className="lg:col-span-6 bg-surface border border-neutral-200 rounded-[10px] shadow-card flex flex-col">
          <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-neutral-900">
                Pending assignments &amp; CIE tasks
              </h2>
              <p className="text-[11px] text-neutral-500 mt-0.5">Submissions due this academic fortnight</p>
            </div>
            <Link href="/assignments" className="text-xs font-medium text-brand-600 hover:text-brand-700 hover:underline">
              View All ({assignments.length})
            </Link>
          </div>

          <div className="divide-y divide-neutral-200 flex-1">
            {assignments.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  title="No assignments due"
                  description="You have no pending assignments or CIE tasks due this fortnight."
                  actionLabel="View Past Submissions"
                  action={{
                    label: "View Past Submissions",
                    onClick: () => window.location.assign("/assignments"),
                  }}
                />
              </div>
            ) : (
              assignments.slice(0, 3).map((a) => (
                <div key={a.id} className="p-3.5 flex items-start justify-between gap-3 hover:bg-row-hover transition-colors">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Badge variant="neutral" size="sm" className="font-mono text-[11px]">
                        {a.subjectCode}
                      </Badge>
                      <span className="text-[11px] text-neutral-500 font-medium">Due {a.dueDate}</span>
                    </div>
                    <h3 className="text-xs font-semibold text-neutral-900 mt-1">{a.title}</h3>
                    <p className="text-[11px] text-neutral-500 mt-0.5">Assigned by {a.facultyName} • Max Score: {a.maxMarks}</p>
                  </div>
                  <Link href="/assignments" className="shrink-0 mt-1">
                    <Button variant="primary" size="xs">
                      Submit
                    </Button>
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Official Circulars */}
        <div className="lg:col-span-6 bg-surface border border-neutral-200 rounded-[10px] shadow-card flex flex-col">
          <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-neutral-900">
                Official department notices
              </h2>
              <p className="text-[11px] text-neutral-500 mt-0.5">Circulars from Dean Office and Head of Department</p>
            </div>
            <Link href="/notices" className="text-xs font-medium text-brand-600 hover:text-brand-700 hover:underline">
              Notice Board
            </Link>
          </div>

          <div className="divide-y divide-neutral-200 flex-1">
            {notices.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  title="No circulars published"
                  description="All official announcements have been archived."
                  actionLabel="View All Notices"
                  action={{
                    label: "View All Notices",
                    onClick: () => window.location.assign("/notices"),
                  }}
                />
              </div>
            ) : (
              notices.slice(0, 3).map((n) => (
                <div key={n.id} className="p-3.5 hover:bg-row-hover transition-colors space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="neutral" size="sm">
                      {n.category}
                    </Badge>
                    <span className="text-[11px] font-mono text-neutral-500">{n.publishedDate}</span>
                  </div>
                  <h3 className="text-xs font-semibold text-neutral-900">{n.title}</h3>
                  <p className="text-[11px] text-neutral-500 line-clamp-1 leading-relaxed">{n.description}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
