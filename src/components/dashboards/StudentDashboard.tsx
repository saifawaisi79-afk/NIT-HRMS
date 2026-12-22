"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Download,
  IndianRupee,
  CreditCard,
  FileText,
  Calendar,
  ArrowUpRight,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import {
  formatReadableDate,
  computeAttendanceProjection,
} from "@/lib/tokens";
import { BUSINESS_RULES } from "@/lib/constants";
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
import { CgpaSparkline, GpaPoint } from "@/components/charts/CgpaSparkline";
import { StudentIdCardModal, AttendanceSheetModal } from "@/components/documents/PrintDocuments";

export default function StudentDashboard() {
  const {
    authUser,
    authScope,
    department,
    studentList,
    studentAttendance,
    timetable,
    subjects,
    assignments,
    notices,
    fees,
    results,
  } = useDepartment();

  const [idCardOpen, setIdCardOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const studentProfile = studentList[0];
  const studentFee = fees[0];
  const hasFeeRecord = Boolean(studentFee);
  const isFeeCleared = studentFee ? studentFee.pendingAmount <= 0 : true;
  const feeDueDate = studentFee ? new Date(studentFee.dueDate) : null;
  const today = new Date();
  const isOverdue = Boolean(
    studentFee && !isFeeCleared && feeDueDate && !Number.isNaN(feeDueDate.getTime()) && today > feeDueDate
  );
  const overdueDays =
    feeDueDate && isOverdue
      ? Math.max(1, Math.floor((today.getTime() - feeDueDate.getTime()) / (1000 * 60 * 60 * 24)))
      : 0;

  const hour = today.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const currentDayName = dayNames[today.getDay()] || "Monday";

  const studentInfo = {
    name: authUser?.name || studentProfile?.name || "Student",
    usn: authScope?.studentUsn || authUser?.loginId || "-",
    semester: authScope?.studentSemester
      ? `Semester ${authScope.studentSemester}`
      : studentProfile?.semester
        ? `Semester ${studentProfile.semester}`
        : "Unassigned",
    section: studentProfile?.section ? `Section ${studentProfile.section}` : "Unassigned",
    academicYear: department.academicYear || "Active Session",
    program: department.name || "Academic Program",
    cgpa: studentProfile?.cgpa || 0,
    avatar: authUser?.avatarUrl || "",
  };

  // Derive subject-wise attendance strictly from real Attendance logs
  const subjectAttendance: CourseAttendanceItem[] = useMemo(() => {
    if (!studentAttendance || studentAttendance.length === 0) return [];
    const grouped = new Map<
      string,
      { code: string; name: string; faculty: string; attended: number; classesHeld: number }
    >();
    for (const rec of studentAttendance) {
      const existing = grouped.get(rec.subjectCode) || {
        code: rec.subjectCode,
        name: rec.subjectName,
        faculty: rec.facultyName,
        attended: 0,
        classesHeld: 0,
      };
      existing.classesHeld += 1;
      if (rec.status === "Present" || rec.status === "On Duty" || rec.status === "Late") {
        existing.attended += 1;
      }
      grouped.set(rec.subjectCode, existing);
    }
    return Array.from(grouped.values()).map((c) => ({
      ...c,
      percentage: c.classesHeld > 0 ? parseFloat(((c.attended / c.classesHeld) * 100).toFixed(1)) : 0,
    }));
  }, [studentAttendance]);

  const totalAttended = subjectAttendance.reduce((sum, c) => sum + c.attended, 0);
  const totalHeld = subjectAttendance.reduce((sum, c) => sum + c.classesHeld, 0);
  const overallPct = totalHeld > 0 ? parseFloat(((totalAttended / totalHeld) * 100).toFixed(1)) : 0;
  const overallProjection =
    totalHeld > 0 ? computeAttendanceProjection(totalAttended, totalHeld, 75, 85) : null;

  const lowestCourse = useMemo(() => {
    if (subjectAttendance.length === 0) return null;
    const sorted = [...subjectAttendance].sort((a, b) => a.percentage - b.percentage);
    const first = sorted[0];
    if (first.percentage < BUSINESS_RULES.attendance.cutoff) return first;
    return null;
  }, [subjectAttendance]);

  const lowestProj = lowestCourse
    ? computeAttendanceProjection(lowestCourse.attended, lowestCourse.classesHeld, 75, 80)
    : null;

  const todayTimeline = useMemo(() => {
    return timetable
      .filter((t) => t.day === currentDayName)
      .sort((a, b) => a.period - b.period)
      .map((t) => ({
        id: t.id,
        time: t.timeSlot,
        title: t.subjectName,
        meta: t.subjectCode,
        subtitle: `${t.facultyName} · ${t.room}`,
        status: t.type,
        variant: "neutral" as const,
        isCurrent: false,
      }));
  }, [timetable, currentDayName]);

  const gpaTrend: GpaPoint[] = useMemo(() => {
    if (!results || results.length === 0) return [];
    const bySem = new Map<number, { credits: number; marks: number }[]>();
    for (const r of results) {
      const list = bySem.get(r.semester) || [];
      list.push({ credits: r.credits, marks: r.totalMarks });
      bySem.set(r.semester, list);
    }
    return Array.from(bySem.entries())
      .sort(([a], [b]) => a - b)
      .map(([sem, courses]) => ({
        semester: `Sem ${sem}`,
        sgpa: BUSINESS_RULES.grades.calculateSGPA(courses),
      }));
  }, [results]);

  const agendaItems = useMemo(() => {
    return [
      ...assignments.slice(0, 3).map((a) => ({
        id: a.id,
        type: "Assignment",
        title: a.title,
        meta: `${a.subjectCode} · Due ${formatReadableDate(a.dueDate)}`,
        href: "/assignments",
        urgent: true,
      })),
      ...notices.slice(0, 2).map((n) => ({
        id: n.id,
        type: "Circular",
        title: n.title,
        meta: `${n.category} · ${formatReadableDate(n.publishedDate)}`,
        href: "/notices",
        urgent: false,
      })),
    ];
  }, [assignments, notices]);

  return (
    <StaggerGroup className="space-y-6">
      {/* 1. Personal Hero */}
      <StaggerItem>
        <section className="rounded-[18px] bg-surface-raised hero-mesh hero-grain shadow-bento p-5 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-neutral-600">
                <StatusDot label="Active Student" variant="success" />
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
                .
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

            <div className="lg:w-[340px] shrink-0 rounded-[14px] bg-surface/90 backdrop-blur-sm p-4 shadow-card space-y-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="overline-label">{currentDayName} Schedule</span>
                <StatusDot
                  label={todayTimeline.length > 0 ? `${todayTimeline.length} classes` : "No classes"}
                  variant={todayTimeline.length > 0 ? "brand" : "neutral"}
                />
              </div>
              {todayTimeline.length > 0 ? (
                <div>
                  <h2 className="text-sm font-semibold text-neutral-900">{todayTimeline[0].title}</h2>
                  <p className="text-xs text-neutral-600 mt-0.5">{todayTimeline[0].subtitle}</p>
                  <p className="text-[11px] font-mono text-neutral-500 mt-1">{todayTimeline[0].time}</p>
                </div>
              ) : (
                <p className="text-xs text-neutral-500">
                  No timetable sessions scheduled for {currentDayName}.
                </p>
              )}
              <div className="pt-2.5 border-t border-border-subtle flex items-center justify-between text-[11px]">
                <Link
                  href="/timetable"
                  className="text-brand-700 font-medium hover:underline inline-flex items-center gap-0.5"
                >
                  <span>View Timetable</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </StaggerItem>

      {/* 2. Shortage Alert (only when real attendance falls below 75%) */}
      {lowestCourse && lowestProj && (
        <StaggerItem>
          <InlineCallout
            id={`student-${lowestCourse.code}-shortage`}
            severity="warning"
            title={`Attendance Shortage Alert · ${lowestCourse.code} ${lowestCourse.name}`}
            metric={`${lowestCourse.attended} / ${lowestCourse.classesHeld} (${lowestCourse.percentage.toFixed(1)}%)`}
            description={
              <>
                Attendance in {lowestCourse.code} is below the mandatory 75.0% AICTE cutoff.
                Attend the next {lowestProj.neededForComfort} consecutive classes to recover standing.
              </>
            }
            actionLabel="Submit On-Duty / Medical Slip"
            actionHref="/leaves"
            dismissible
          />
        </StaggerItem>
      )}

      {/* 3. Attendance Hub + Today's Schedule */}
      <StaggerItem className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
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
                  {overallProjection
                    ? `${overallProjection.summary}.`
                    : "No attendance records logged yet for the current term."}
                </p>
              </div>
            </div>

            <Link
              href="/attendance"
              className="text-xs font-medium text-brand-700 hover:underline inline-flex items-center gap-1 self-start sm:self-center shrink-0"
            >
              <span>Attendance log</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {subjectAttendance.length === 0 ? (
            <EmptyState
              title="No attendance records yet"
              description="Course-wise percentages and skip margins will populate once faculty mark attendance."
              actionLabel="View Subjects"
              onAction={() => window.location.assign("/subjects")}
            />
          ) : (
            <AttendanceCalculator courses={subjectAttendance} interactive linkSubjects />
          )}
        </section>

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
                description="No timetable slots are published for today."
                actionLabel="Open Timetable"
                onAction={() => window.location.assign("/timetable")}
              />
            ) : (
              <Timeline items={todayTimeline} />
            )}
          </div>

          <div className="pt-3 border-t border-border-subtle flex items-center justify-between text-[11px] text-neutral-500">
            <span>{todayTimeline.length} scheduled periods today</span>
            <Link href="/subjects" className="text-brand-700 hover:underline font-medium">
              {subjects.length} Subjects →
            </Link>
          </div>
        </section>
      </StaggerItem>

      {/* 4. Secondary Row: CGPA, Fees, Agenda */}
      <StaggerItem className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="md:col-span-4">
          <StatCard
            variant="sparkline"
            label="Cumulative CGPA"
            value={studentInfo.cgpa > 0 ? <CountUpNumber value={studentInfo.cgpa} decimals={2} /> : "-"}
            subtitle={results.length > 0 ? "Published transcript record" : "No grades published yet"}
            trend={{ label: results.length > 0 ? `${results.length} courses` : "Awaiting exams", tone: "neutral" }}
            visual={
              <div className="space-y-2">
                <CgpaSparkline data={gpaTrend} height={88} />
                <div className="flex items-center justify-between pt-2 border-t border-border-subtle text-xs">
                  <span className="text-neutral-500">{results.length} Graded Courses</span>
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
              !hasFeeRecord ? (
                "₹0"
              ) : isFeeCleared ? (
                "₹0"
              ) : (
                <CountUpNumber value={studentFee.pendingAmount} prefix="₹" indianFormat />
              )
            }
            trend={{
              label: !hasFeeRecord
                ? "No fee invoice issued"
                : isFeeCleared
                  ? "All dues cleared"
                  : isOverdue && feeDueDate
                    ? `Overdue by ${overdueDays} days (${formatReadableDate(feeDueDate)})`
                    : studentFee?.dueDate
                      ? `Due ${formatReadableDate(studentFee.dueDate)}`
                      : "Pending",
              tone: !hasFeeRecord || isFeeCleared ? "success" : isOverdue ? "danger" : "warning",
            }}
            icon={<IndianRupee className="w-4 h-4" />}
            action={
              <Link href="/fees">
                <Button variant={!hasFeeRecord || isFeeCleared ? "secondary" : "primary"} size="xs">
                  {!hasFeeRecord ? "View Ledger" : isFeeCleared ? "View Receipt" : "Pay Now"}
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

          {agendaItems.length === 0 ? (
            <EmptyState
              title="No upcoming deadlines"
              description="Assignments and department circulars will appear here when published."
            />
          ) : (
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
          )}
        </section>
      </StaggerItem>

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
