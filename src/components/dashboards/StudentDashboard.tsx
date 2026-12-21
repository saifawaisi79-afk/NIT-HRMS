"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Download,
  IndianRupee,
  Clock,
  CreditCard,
  FileText,
  Calendar,
  ArrowUpRight,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import {
  formatINR,
  formatReadableDate,
  computeAttendanceProjection,
} from "@/lib/tokens";
import {
  Button,
  StatusDot,
  InlineCallout,
  StatCard,
  Timeline,
  StaggerGroup,
  StaggerItem,
  CountUpNumber,
  EmptyState,
} from "@/components/ui";
import { AttendanceRadial } from "@/components/charts/AttendanceRadial";
import { AttendanceCalculator, CourseAttendanceItem } from "@/components/charts/AttendanceCalculator";
import { CgpaSparkline } from "@/components/charts/CgpaSparkline";
import { StudentIdCardModal, AttendanceSheetModal } from "@/components/documents/PrintDocuments";

export default function StudentDashboard() {
  const { notices, assignments, fees } = useDepartment();
  const [idCardOpen, setIdCardOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const studentFee =
    fees.find((f) => f.usn === "1NT23CS042" || f.studentName.toLowerCase().includes("saif")) ||
    fees[0];
  const isFeeCleared = studentFee ? studentFee.pendingAmount === 0 : false;
  const feeDueDate = studentFee ? new Date(studentFee.dueDate) : new Date("2026-09-30");
  const today = new Date();
  const isOverdue = !isFeeCleared && today > feeDueDate;
  const overdueDays = Math.max(
    1,
    Math.floor((today.getTime() - feeDueDate.getTime()) / (1000 * 60 * 60 * 24))
  );

  const hour = today.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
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
    avatar:
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
  };

  const subjectAttendance: CourseAttendanceItem[] = useMemo(
    () => [
      {
        code: "CS501",
        name: "Database Management Systems",
        faculty: "Dr. Priya Sharma",
        percentage: parseFloat(((27 / 32) * 100).toFixed(1)),
        classesHeld: 32,
        attended: 27,
      },
      {
        code: "CS502",
        name: "Operating Systems Principles",
        faculty: "Prof. Rajesh K.",
        percentage: parseFloat(((25 / 33) * 100).toFixed(1)),
        classesHeld: 33,
        attended: 25,
      },
      {
        code: "CS503",
        name: "Computer Networks",
        faculty: "Prof. Amit Deshmukh",
        percentage: parseFloat(((30 / 32) * 100).toFixed(1)),
        classesHeld: 32,
        attended: 30,
      },
      {
        code: "CS301",
        name: "Data Structures & Algorithms",
        faculty: "Prof. Ananya Roy",
        percentage: parseFloat(((29 / 32) * 100).toFixed(1)),
        classesHeld: 32,
        attended: 29,
      },
    ],
    []
  );

  const totalAttended = subjectAttendance.reduce((sum, c) => sum + c.attended, 0);
  const totalHeld = subjectAttendance.reduce((sum, c) => sum + c.classesHeld, 0);
  const overallPct = parseFloat(((totalAttended / totalHeld) * 100).toFixed(1));
  const overallProjection = computeAttendanceProjection(totalAttended, totalHeld, 75, 85);

  const cs502Proj = computeAttendanceProjection(25, 33, 75, 80);

  const todayTimeline = [
    {
      id: "p1",
      time: "09:00 AM",
      title: "Data Structures & Algorithms",
      meta: "CS301",
      subtitle: "Prof. Ananya Roy · Room CS-201",
      status: "Completed",
      variant: "success" as const,
      isCurrent: false,
    },
    {
      id: "p2",
      time: "10:00 AM",
      title: "Database Management Systems",
      meta: "CS501",
      subtitle: "Dr. Priya Sharma · Room CS-202",
      status: "Completed",
      variant: "success" as const,
      isCurrent: false,
    },
    {
      id: "p3",
      time: "11:15 AM",
      title: "Computer Networks",
      meta: "CS503",
      subtitle: "Prof. Amit Deshmukh · Room CS-201",
      isCurrent: true,
    },
    {
      id: "p4",
      time: "02:00 PM",
      title: "Operating Systems & Networks Lab",
      meta: "CS505L",
      subtitle: "Prof. Rajesh K. · Computing Lab 3",
      status: "Upcoming · Lab",
      variant: "neutral" as const,
      isCurrent: false,
    },
  ];

  const activeSession = todayTimeline.find((t) => t.isCurrent) || todayTimeline[0];

  const agendaItems = [
    ...assignments.slice(0, 2).map((a) => ({
      id: a.id,
      type: "Assignment",
      title: a.title,
      meta: `${a.subjectCode} · Due ${formatReadableDate(a.dueDate)}`,
      href: "/assignments",
      urgent: true,
    })),
    {
      id: "exam-cie1",
      type: "Examination",
      title: "CIE-1 Assessment Begins (CS501–CS504)",
      meta: "22 Sep 2026 · 09:30 AM · Hall A",
      href: "/exams",
      urgent: false,
    },
    ...(notices.slice(0, 1).map((n) => ({
      id: n.id,
      type: "Circular",
      title: n.title,
      meta: `${n.category} · ${formatReadableDate(n.publishedDate)}`,
      href: "/notices",
      urgent: false,
    }))),
  ];

  return (
    <StaggerGroup className="space-y-6">
      {/* 1. Personal Editorial Hero (Greeting + Live Next/Now Session + Document Prints) */}
      <StaggerItem>
        <section className="rounded-[18px] bg-surface-raised hero-mesh hero-grain shadow-bento p-5 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-neutral-600">
                <StatusDot label="Enrolled Active" variant="success" />
                <span className="text-neutral-300">·</span>
                <span className="font-mono text-[11px] font-medium text-neutral-800 whitespace-nowrap">
                  {studentInfo.usn}
                </span>
                <span className="text-neutral-300">·</span>
                <span>
                  {studentInfo.semester} ({studentInfo.section})
                </span>
              </div>

              <h1 className="hero-title">
                {greeting}, {studentInfo.name.split(" ")[0]}.
              </h1>

              <p className="text-[13px] text-neutral-600 max-w-xl leading-relaxed">
                {studentInfo.program} · Academic Session{" "}
                <span className="whitespace-nowrap font-medium text-neutral-800">
                  {studentInfo.academicYear}
                </span>
                . You are eligible for CIE-1 examinations across all registered credits.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1.5">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<CreditCard className="w-3.5 h-3.5" />}
                  onClick={() => setIdCardOpen(true)}
                >
                  ID Card
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Download className="w-3.5 h-3.5" />}
                  onClick={() => setSheetOpen(true)}
                >
                  Attendance Sheet
                </Button>
              </div>
            </div>

            {/* Live Focal Focus Card: Right Now / Next Class */}
            <div className="lg:w-[340px] shrink-0 rounded-[14px] bg-surface/90 backdrop-blur-sm p-4 shadow-card space-y-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="overline-label">Right Now</span>
                <StatusDot label="In Session · CS-201" variant="brand" pulse />
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <h2 className="text-sm font-semibold text-neutral-900">
                    {activeSession.title}
                  </h2>
                  <span className="font-mono text-[11px] text-neutral-500">
                    {activeSession.meta}
                  </span>
                </div>
                <p className="text-xs text-neutral-600 mt-0.5">{activeSession.subtitle}</p>
              </div>
              <div className="pt-2.5 border-t border-border-subtle flex items-center justify-between text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-mono text-neutral-700 tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-brand-700" />
                  11:15 AM – 12:15 PM
                </span>
                <Link
                  href="/timetable"
                  className="text-brand-700 font-medium hover:underline inline-flex items-center gap-0.5"
                >
                  <span>Timetable</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </StaggerItem>

      {/* 2. Calm Actionable Inline Callout (replaces generic yellow banner) */}
      <StaggerItem>
        <InlineCallout
          id="student-cs502-shortage"
          severity="warning"
          title="Attendance Shortage Alert · CS502 Operating Systems has 0 skip margin"
          metric={`${25} / ${33} (${cs502Proj.percentage.toFixed(1)}%)`}
          description={
            <>
              Missing the next scheduled lecture reduces your CS502 standing to{" "}
              <strong className="font-mono text-neutral-900">{cs502Proj.ifMissOne}%</strong>,
              below the mandatory 75.0% AICTE cutoff.{" "}
              <span className="font-medium text-neutral-900">
                Attend the next {cs502Proj.neededForComfort} consecutive classes to reach 80%.
              </span>
            </>
          }
          actionLabel="Submit On-Duty / Medical Slip"
          actionHref="/leaves"
          dismissible
        />
      </StaggerItem>

      {/* 3. Primary Asymmetric Bento Grid: Attendance Hub (7 cols) + Today's Timeline (5 cols) */}
      <StaggerItem className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left 7: Attendance Command Center */}
        <section className="lg:col-span-7 bento-card p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-border-subtle">
            <div className="flex items-center gap-4 sm:gap-5">
              <AttendanceRadial
                percentage={overallPct}
                attended={totalAttended}
                held={totalHeld}
                size={128}
              />
              <div className="space-y-1 min-w-0">
                <span className="overline-label">Aggregate Standing</span>
                <h2 className="page-title text-xl sm:text-2xl">Course Attendance</h2>
                <p className="text-xs text-neutral-600 leading-relaxed max-w-xs">
                  {overallProjection.summary}. Toggle below to simulate upcoming lectures.
                </p>
              </div>
            </div>

            <Link
              href="/attendance"
              className="text-xs font-medium text-brand-700 hover:underline inline-flex items-center gap-1 self-start sm:self-center shrink-0"
            >
              <span>16-week heatmap</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <AttendanceCalculator courses={subjectAttendance} interactive linkSubjects />
        </section>

        {/* Right 5: Vertical Today's Schedule Timeline */}
        <section className="lg:col-span-5 bento-card p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-border-subtle">
            <div>
              <span className="overline-label">{currentDayName} Timetable</span>
              <h2 className="text-base font-serif font-medium text-neutral-900 mt-0.5">
                Today&apos;s Class Timeline
              </h2>
            </div>
            <Link
              href="/timetable"
              className="text-xs font-medium text-brand-700 hover:underline inline-flex items-center gap-0.5 shrink-0"
            >
              <span>Full Matrix</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex-1">
            {todayTimeline.length === 0 ? (
              <EmptyState
                title="No sessions today"
                description="Review the weekly schedule matrix for upcoming labs and lectures."
                actionLabel="Full Matrix"
                onAction={() => window.location.assign("/timetable")}
              />
            ) : (
              <Timeline items={todayTimeline} />
            )}
          </div>

          <div className="pt-3 border-t border-border-subtle flex items-center justify-between text-[11px] text-neutral-500">
            <span>4 scheduled periods · 24 registered credits</span>
            <Link href="/subjects" className="text-brand-700 hover:underline font-medium">
              6 Subjects →
            </Link>
          </div>
        </section>
      </StaggerItem>

      {/* 4. Secondary Asymmetric Row: CGPA Sparkline (4 cols) + Payable Fees (4 cols) + Upcoming Agenda (4 cols) */}
      <StaggerItem className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="md:col-span-4">
          <StatCard
            variant="sparkline"
            label="Cumulative CGPA"
            value={<CountUpNumber value={studentInfo.cgpa} decimals={2} />}
            subtitle="Rank #4 in CSE Section A · Semesters 1–4"
            trend={{ label: "+0.11 vs Sem 3", tone: "success" }}
            visual={
              <div className="space-y-2">
                <CgpaSparkline height={88} />
                <div className="flex items-center justify-between pt-2 border-t border-border-subtle text-xs">
                  <span className="text-neutral-500">24 Credits Cleared</span>
                  <Link href="/results" className="text-brand-700 font-medium hover:underline">
                    Transcripts →
                  </Link>
                </div>
              </div>
            }
          />
        </div>

        <div className="md:col-span-4">
          <StatCard
            variant="actionable"
            label="Payable Fee Dues"
            value={
              isFeeCleared ? (
                "₹0"
              ) : (
                <CountUpNumber
                  value={studentFee?.pendingAmount || 50000}
                  prefix="₹"
                  indianFormat
                />
              )
            }
            trend={{
              label: isFeeCleared
                ? "All dues cleared"
                : isOverdue
                  ? `Overdue by ${overdueDays} days (${formatReadableDate(feeDueDate)})`
                  : `Due ${formatReadableDate(feeDueDate)}`,
              tone: isFeeCleared ? "success" : isOverdue ? "danger" : "warning",
            }}
            icon={<IndianRupee className="w-4 h-4" />}
            action={
              <Link href="/fees">
                <Button variant={isFeeCleared ? "secondary" : "primary"} size="xs">
                  {isFeeCleared ? "View Receipt" : "Pay Now"}
                </Button>
              </Link>
            }
            className="h-full"
          />
        </div>

        <section className="md:col-span-4 bento-card p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between pb-2.5 border-b border-border-subtle">
            <div>
              <span className="overline-label">Deadlines &amp; Notices</span>
              <h2 className="text-sm font-semibold text-neutral-900 mt-0.5">Upcoming Agenda</h2>
            </div>
            <Link href="/assignments" className="text-xs text-brand-700 font-medium hover:underline">
              All Tasks →
            </Link>
          </div>

          <div className="space-y-2.5 flex-1">
            {agendaItems.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="flex items-start gap-2.5 p-2 rounded-[8px] hover:bg-row-hover transition-colors group"
              >
                <div className="w-7 h-7 rounded-[6px] bg-surface-subtle flex items-center justify-center text-neutral-500 group-hover:text-brand-700 shrink-0 mt-0.5">
                  {item.type === "Assignment" ? (
                    <FileText className="w-3.5 h-3.5" />
                  ) : (
                    <Calendar className="w-3.5 h-3.5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                      {item.type}
                    </span>
                    {item.urgent && <StatusDot label="Due soon" variant="warning" />}
                  </div>
                  <p className="text-xs font-medium text-neutral-900 group-hover:text-brand-700 truncate mt-0.5">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-neutral-500 font-mono truncate">{item.meta}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </StaggerItem>

      {/* Printable Official Documents */}
      <StudentIdCardModal
        isOpen={idCardOpen}
        onClose={() => setIdCardOpen(false)}
        student={studentInfo}
      />
      <AttendanceSheetModal
        isOpen={sheetOpen}
        onClose={() => setSheetOpen(false)}
        student={studentInfo}
        courses={subjectAttendance}
        overallPct={overallPct}
      />
    </StaggerGroup>
  );
}
