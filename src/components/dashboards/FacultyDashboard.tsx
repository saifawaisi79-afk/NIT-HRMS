"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Clock,
  CreditCard,
  ChevronRight,
  Users,
  AlertTriangle,
  FilePenLine,
  UserPlus,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { formatINR } from "@/lib/tokens";
import { BUSINESS_RULES } from "@/lib/constants";
import {
  Avatar,
  Button,
  StatusDot,
  StatCard,
  EmptyState,
  StaggerGroup,
  StaggerItem,
  CountUpNumber,
} from "@/components/ui";

export default function FacultyDashboard() {
  const {
    authUser,
    authScope,
    department,
    facultyList,
    studentList,
    timetable,
    salaries,
    assignments,
    leaves,
  } = useDepartment();

  const myFaculty = facultyList.find((f) => f.empId === authUser?.loginId);
  const facultySalary = salaries[0] || null;

  const today = new Date();
  const hour = today.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const currentDayName = dayNames[today.getDay()] || "Monday";

  const todayClasses = useMemo(
    () =>
      timetable
        .filter((t) => t.day === currentDayName && t.facultyName === authUser?.name)
        .sort((a, b) => a.period - b.period),
    [timetable, currentDayName, authUser?.name]
  );

  const studentsAtRisk = useMemo(
    () =>
      studentList.filter(
        (s) => s.status === "At Risk" || s.attendanceRate < BUSINESS_RULES.attendance.cutoff
      ),
    [studentList]
  );

  const avgClassAtt =
    studentList.length > 0
      ? parseFloat(
          (studentList.reduce((acc, s) => acc + s.attendanceRate, 0) / studentList.length).toFixed(1)
        )
      : 0;

  const pendingStudentLeaves = leaves.filter(
    (l) => l.status === "Pending" && l.applicantType === "Student"
  ).length;

  const facultyInfo = {
    name: authUser?.name || "Faculty Member",
    designation: myFaculty?.designation || "Faculty",
    department: department.name || "Department",
    empId: authScope?.facultyEmpId || authUser?.loginId || "-",
    officeRoom: authUser?.officeRoom || myFaculty?.officeRoom || "Unassigned",
    assignedSectionsCount: authScope?.assignedSectionIds.length || 0,
  };

  return (
    <StaggerGroup className="space-y-6">
      <StaggerItem>
        <section className="rounded-[18px] bg-surface-raised hero-mesh hero-grain shadow-bento p-5 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start gap-4 min-w-0">
              <Avatar
                src={authUser?.avatarUrl || ""}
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
                  <span>{facultyInfo.officeRoom}</span>
                </div>
                <h1 className="hero-title">{greeting}, {facultyInfo.name}.</h1>
                <p className="text-[13px] text-neutral-600">
                  {facultyInfo.designation} · {facultyInfo.department}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 self-start lg:self-center">
              <Link href="/onboarding/students">
                <Button variant="secondary" size="sm" leftIcon={<UserPlus className="w-3.5 h-3.5" />}>
                  Onboard Students
                </Button>
              </Link>
              <Link href="/attendance">
                <Button variant="primary" size="sm" leftIcon={<CalendarCheck className="w-3.5 h-3.5" />}>
                  Mark Attendance
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-border-subtle grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <span className="overline-label">Today&apos;s Classes</span>
              <p className="font-serif text-2xl font-medium text-neutral-900 mt-0.5 tabular-nums">
                <CountUpNumber value={todayClasses.length} suffix=" Sessions" />
              </p>
              <span className="text-[11px] text-neutral-500">{currentDayName} roster</span>
            </div>
            <div>
              <span className="overline-label">Assigned Students</span>
              <p className="font-serif text-2xl font-medium text-neutral-900 mt-0.5 tabular-nums">
                <CountUpNumber value={studentList.length} />
              </p>
              <span className="text-[11px] text-neutral-500">
                Across {facultyInfo.assignedSectionsCount} assigned section(s)
              </span>
            </div>
            <div>
              <span className="overline-label">Class Attendance</span>
              <p className="font-serif text-2xl font-medium text-neutral-900 mt-0.5 tabular-nums">
                {studentList.length > 0 ? <CountUpNumber value={avgClassAtt} decimals={1} suffix="%" /> : "-"}
              </p>
              <span className="text-[11px] text-neutral-500">75.0% institutional cutoff</span>
            </div>
            <div>
              <span className="overline-label">Active Assignments</span>
              <p className="font-serif text-2xl font-medium text-neutral-900 mt-0.5 tabular-nums">
                <CountUpNumber value={assignments.length} />
              </p>
              <span className="text-[11px] text-neutral-500">Published coursework</span>
            </div>
          </div>
        </section>
      </StaggerItem>

      <StaggerItem className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-5">
          <section className="bento-card p-5 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
              <div>
                <span className="overline-label">Daily Roster</span>
                <h2 className="text-base font-serif font-medium text-neutral-900 mt-0.5">
                  Assigned Lectures &amp; Labs ({currentDayName})
                </h2>
              </div>
              <Link href="/timetable" className="text-xs font-medium text-brand-700 hover:underline">
                Full Schedule →
              </Link>
            </div>

            {todayClasses.length === 0 ? (
              <EmptyState
                title="No classes scheduled today"
                description="Timetable periods assigned to you for today will appear here."
                actionLabel="Open Schedule"
                onAction={() => window.location.assign("/timetable")}
              />
            ) : (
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
                            href={`/subjects/${cls.subjectCode}`}
                            className="text-[13px] font-medium text-neutral-900 hover:text-brand-700 hover:underline"
                          >
                            {cls.subjectName}
                          </Link>
                          <span className="font-mono text-[11px] text-neutral-500">{cls.subjectCode}</span>
                        </div>
                        <p className="text-xs text-neutral-500 mt-0.5">
                          Sem {cls.semester} · Sec {cls.section} · {cls.room}
                        </p>
                        <p className="text-[11px] font-mono text-neutral-500 mt-0.5 tabular-nums">
                          {cls.timeSlot}
                        </p>
                      </div>
                    </div>

                    <Link href="/attendance">
                      <Button variant="primary" size="xs">
                        Mark Register
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>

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

            {studentsAtRisk.length === 0 ? (
              <EmptyState
                title={studentList.length === 0 ? "No students onboarded yet" : "No students below threshold"}
                description={
                  studentList.length === 0
                    ? "Onboard students into your assigned section(s) to track attendance standing."
                    : "All students in your assigned sections are currently meeting attendance rules."
                }
                actionLabel={studentList.length === 0 ? "Onboard Students" : undefined}
                onAction={
                  studentList.length === 0 ? () => window.location.assign("/onboarding/students") : undefined
                }
              />
            ) : (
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
                        <p className="text-[11px] text-neutral-500 truncate">
                          Semester {s.semester} · Section {s.section}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono font-semibold text-danger tabular-nums">
                      {s.attendanceRate}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="lg:col-span-5 space-y-5">
          {facultySalary ? (
            <StatCard
              variant="actionable"
              label={`${facultySalary.month} Disbursed Pay`}
              value={<CountUpNumber value={facultySalary.netSalary} prefix="₹" indianFormat />}
              trend={{
                label: `Gross ${formatINR(facultySalary.grossSalary)} · ${facultySalary.status}`,
                tone: facultySalary.status === "Disbursed" ? "success" : "warning",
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
          ) : (
            <div className="bento-card p-5">
              <EmptyState
                title="No payslips generated"
                description="Monthly payroll disbursements will appear here once processed by Administration."
              />
            </div>
          )}

          <div className="bento-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-brand-700" strokeWidth={1.6} />
                <h3 className="text-sm font-semibold text-neutral-900">Academic Operations</h3>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-[10px] bg-surface-subtle hover:bg-row-hover transition-colors duration-150">
                <div className="flex items-center gap-2.5">
                  <FilePenLine className="w-4 h-4 text-neutral-500" />
                  <div>
                    <p className="font-medium text-neutral-900">CIE Marks &amp; Assignments</p>
                    <p className="text-[11px] text-neutral-500">
                      {assignments.length} active coursework items
                    </p>
                  </div>
                </div>
                <Link href="/assignments" className="text-brand-700 font-medium hover:underline">
                  Open <ChevronRight className="w-3.5 h-3.5 inline" />
                </Link>
              </div>

              <div className="flex items-center justify-between p-3 rounded-[10px] bg-surface-subtle hover:bg-row-hover transition-colors duration-150">
                <div className="flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-neutral-500" />
                  <div>
                    <p className="font-medium text-neutral-900">Leave Applications</p>
                    <p className="text-[11px] text-neutral-500">
                      {pendingStudentLeaves} pending requests
                    </p>
                  </div>
                </div>
                <Link href="/leaves" className="text-brand-700 font-medium hover:underline">
                  View <ChevronRight className="w-3.5 h-3.5 inline" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </StaggerItem>
    </StaggerGroup>
  );
}
