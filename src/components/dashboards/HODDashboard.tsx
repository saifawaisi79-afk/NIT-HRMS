"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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
  Check,
  X,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  CartesianGrid,
  ReferenceLine,
  Cell,
} from "recharts";
import { useDepartment } from "@/context/DepartmentContext";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StatusDot } from "@/components/ui/StatusDot";
import { StatCard } from "@/components/ui/StatCard";
import { Tabs } from "@/components/ui/Tabs";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { StaggerGroup, StaggerItem, CountUpNumber } from "@/components/ui/Motion";
import { EmptyState } from "@/components/ui/EmptyState";
import { BUSINESS_RULES } from "@/lib/constants";
import { formatShortDate } from "@/lib/tokens";
import { MOTION_EASINGS, MOTION_SPRINGS, MOTION_TRANSITIONS } from "@/lib/motion";
import { FacultyMember } from "@/lib/data/cse-demo-data";

export default function HODDashboard() {
  const prefersReduced = useReducedMotion();
  const {
    authUser,
    department,
    facultyList,
    studentList,
    leaves,
    fees,
    salaries,
    updateLeaveStatus,
    workload,
  } = useDepartment();

  const [facultyFilter, setFacultyFilter] = useState<string>("All");

  const filteredFaculty = useMemo(() => {
    if (facultyFilter === "All") return facultyList;
    return facultyList.filter((f) => f.designation === facultyFilter);
  }, [facultyList, facultyFilter]);

  const pendingLeaves = useMemo(
    () => leaves.filter((l) => l.status === "Pending"),
    [leaves]
  );

  const studentsAtRisk = useMemo(
    () =>
      studentList.filter(
        (s) =>
          s.status === "At Risk" ||
          s.attendanceRate < BUSINESS_RULES.attendance.cutoff
      ),
    [studentList]
  );

  const cohortAttendance = useMemo(() => {
    const map = new Map<number, { total: number; count: number }>();
    studentList.forEach((s) => {
      const prev = map.get(s.semester) || { total: 0, count: 0 };
      map.set(s.semester, { total: prev.total + s.attendanceRate, count: prev.count + 1 });
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => a - b)
      .map(([sem, stats]) => ({
        semester: `Sem ${sem}`,
        avg: Number((stats.total / Math.max(stats.count, 1)).toFixed(1)),
      }));
  }, [studentList]);

  const totalPayroll = salaries.reduce((sum, s) => sum + s.netSalary, 0);
  const disbursedPayroll = salaries.filter((s) => s.status === "Disbursed").length;
  const totalFeeAssessment = fees.reduce((sum, f) => sum + f.totalFee, 0);
  const totalFeePaid = fees.reduce((sum, f) => sum + f.paidAmount, 0);
  const feeClearancePct =
    totalFeeAssessment > 0 ? Number(((totalFeePaid / totalFeeAssessment) * 100).toFixed(1)) : 0;
  const clearedFeeStudents = fees.filter((f) => f.pendingAmount <= 0).length;

  const facultyColumns: DataTableColumn<FacultyMember>[] = [
    {
      key: "name",
      header: "Faculty Member",
      sortable: true,
      sortValue: (f) => f.name,
      cell: (f) => (
        <div className="flex items-center gap-2.5">
          <Avatar src={f.avatar} name={f.name} size="xs" shape="control" />
          <div className="min-w-0">
            <p className="font-medium text-neutral-900 truncate">{f.name}</p>
            <p className="text-[11px] text-neutral-500 truncate">{f.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "empId",
      header: "Emp ID",
      sortable: true,
      sortValue: (f) => f.empId,
      cell: (f) => (
        <span className="font-mono text-[11px] text-neutral-600">{f.empId}</span>
      ),
    },
    {
      key: "designation",
      header: "Designation",
      sortable: true,
      sortValue: (f) => f.designation,
      cell: (f) => <span className="text-neutral-700">{f.designation}</span>,
    },
    {
      key: "experience",
      header: "Experience",
      align: "right",
      sortable: true,
      sortValue: (f) => f.experienceYears,
      cell: (f) => (
        <span className="tabular-nums text-neutral-600 whitespace-nowrap">
          {f.experienceYears} yrs
        </span>
      ),
    },
    {
      key: "subjects",
      header: "Assigned Courses",
      hideOnMobile: true,
      cell: (f) => (
        <span className="text-neutral-600 line-clamp-1">{f.subjects.join(", ")}</span>
      ),
    },
    {
      key: "attendance",
      header: "Presence",
      align: "right",
      sortable: true,
      sortValue: (f) => f.attendanceRate,
      cell: (f) => (
        <StatusDot
          variant={f.attendanceRate >= 90 ? "success" : "brand"}
          label={`${f.attendanceRate}%`}
        />
      ),
    },
  ];

  const filterTabs = [
    "All",
    "Professor",
    "Associate Professor",
    "Assistant Professor",
    "Guest Faculty",
  ].map((d) => ({
    id: d,
    label: d,
    count:
      d === "All"
        ? facultyList.length
        : facultyList.filter((f) => f.designation === d).length,
  }));

  return (
    <StaggerGroup className="space-y-6 font-sans">
      {/* Executive Department Hero */}
      <StaggerItem>
        <section className="relative overflow-hidden rounded-[18px] bg-surface-raised hero-mesh shadow-elevated p-5 sm:p-7">
          <div className="hero-grain" aria-hidden="true" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <StatusDot variant="brand" pulse label="Head of Department" />
                <span className="text-neutral-300">·</span>
                <span className="font-mono text-[11px] text-neutral-500">
                  {department.code} · {department.academicYear}
                </span>
              </div>
              <h1 className="hero-title">Department Executive Console</h1>
              <p className="text-sm text-neutral-600 leading-relaxed">
                {authUser?.name || department.hod.name} · {department.name}.{" "}
                <span className="font-medium text-neutral-800">
                  {pendingLeaves.length} leave sanction{pendingLeaves.length === 1 ? "" : "s"}
                </span>{" "}
                awaiting review and{" "}
                <span className="font-medium text-neutral-800">
                  {studentsAtRisk.length} student{studentsAtRisk.length === 1 ? "" : "s"}
                </span>{" "}
                flagged below {BUSINESS_RULES.attendance.cutoff}% attendance.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link href="/onboarding/faculty">
                <Button variant="secondary" size="sm" icon={Users}>
                  Onboard Faculty
                </Button>
              </Link>
              <Link href="/reports">
                <Button variant="primary" size="sm" icon={BarChart3}>
                  Department Reports
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </StaggerItem>

      {/* Asymmetric Executive Bento Row */}
      <StaggerItem>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Cohort Attendance Hero Card + Bar Chart */}
          <div className="lg:col-span-5 bento-card bg-surface p-5 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="overline-label block">Student Attendance Avg</span>
                <div className="stat-hero mt-1">
                  {studentList.length > 0 ? (
                    <CountUpNumber value={department.avgAttendance} decimals={1} suffix="%" />
                  ) : (
                    "-"
                  )}
                </div>
                <p className="text-xs text-neutral-500 mt-0.5">
                  {studentList.length > 0
                    ? `Across ${studentList.length} department student(s)`
                    : "No department student cohorts yet"}
                </p>
              </div>
              <StatusDot variant="neutral" label="AICTE 75% norm" />
            </div>

            <div className="h-[132px] w-full pt-1">
              {cohortAttendance.length === 0 ? (
                <div className="h-full rounded-[10px] border border-dashed border-neutral-200 bg-surface-subtle flex items-center justify-center text-xs text-neutral-500 px-3 text-center">
                  No semester attendance data available yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={cohortAttendance} margin={{ top: 6, right: 6, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--neutral-200)" />
                    <XAxis
                      dataKey="semester"
                      tick={{ fontSize: 11, fill: "var(--neutral-500)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[50, 100]}
                      tick={{ fontSize: 11, fill: "var(--neutral-500)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <ReferenceLine
                      y={BUSINESS_RULES.attendance.cutoff}
                      stroke="var(--danger)"
                      strokeDasharray="3 3"
                      strokeOpacity={0.7}
                    />
                    <RechartsTooltip
                      cursor={{ fill: "var(--brand-50)", opacity: 0.4 }}
                      contentStyle={{
                        backgroundColor: "var(--surface-raised)",
                        borderColor: "var(--border-subtle)",
                        borderRadius: "10px",
                        fontSize: "12px",
                        boxShadow: "var(--shadow-floating)",
                      }}
                      formatter={(val: unknown) => [`${val}%`, "Cohort Mean"]}
                    />
                    <Bar
                      dataKey="avg"
                      radius={[5, 5, 0, 0]}
                      maxBarSize={36}
                      isAnimationActive={!prefersReduced}
                      animationDuration={680}
                      animationEasing="ease-out"
                    >
                      {cohortAttendance.map((entry) => (
                        <Cell
                          key={entry.semester}
                          fill={
                            entry.avg >= 85
                              ? "var(--brand-600)"
                              : entry.avg >= 75
                                ? "var(--warning)"
                                : "var(--danger)"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatCard
              variant="compact"
              label="Department Students"
              value={<CountUpNumber value={studentList.length} />}
              trend={{
                label: studentList.length > 0 ? "Active department roster" : "Faculty onboard students",
                tone: "neutral",
              }}
              icon={<Users className="w-4 h-4" strokeWidth={1.6} />}
            />
            <StatCard
              variant="compact"
              label="Faculty Strength"
              value={<CountUpNumber value={facultyList.length} />}
              trend={{
                label: facultyList.length > 0 ? "Department teaching staff" : "Add first faculty member",
                tone: facultyList.length > 0 ? "success" : "neutral",
              }}
              icon={<UserCheck className="w-4 h-4" strokeWidth={1.6} />}
            />
            <StatCard
              variant="actionable"
              label="Department Payroll"
              value={salaries.length > 0 ? `₹${totalPayroll.toLocaleString("en-IN")}` : "₹0"}
              trend={{
                label: salaries.length > 0 ? `${disbursedPayroll} of ${salaries.length} disbursed` : "No payroll cycles",
                tone: "neutral",
              }}
              icon={<CreditCard className="w-4 h-4" strokeWidth={1.6} />}
              action={
                <Link href="/salary">
                  <Button variant="secondary" size="xs">
                    View Payroll
                  </Button>
                </Link>
              }
            />
            <StatCard
              variant="actionable"
              label="Student Fee Clearance"
              value={fees.length > 0 ? <CountUpNumber value={feeClearancePct} decimals={1} suffix="%" /> : "-"}
              trend={{
                label: fees.length > 0 ? `${clearedFeeStudents} / ${fees.length} cleared` : "No fee records",
                tone: fees.length > 0 ? "success" : "neutral",
              }}
              icon={<Receipt className="w-4 h-4" strokeWidth={1.6} />}
              action={
                <Link href="/fees">
                  <Button variant="secondary" size="xs">
                    Manage Dues
                  </Button>
                </Link>
              }
            />
          </div>
        </div>
      </StaggerItem>

      {/* Main Operations Split: Workload Matrix & Pending Leave Queue */}
      <StaggerItem>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Faculty Teaching Allocation */}
          <div className="lg:col-span-8 rounded-[14px] bg-surface shadow-card overflow-hidden">
            <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-neutral-900">
                  Faculty teaching allocation
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Weekly contact load against AICTE 16h teaching norm
                </p>
              </div>
              <Link
                href="/workload"
                className="text-xs font-medium text-brand-700 hover:underline inline-flex items-center gap-1"
              >
                <span>Workload Matrix</span>
                <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.6} />
              </Link>
            </div>

            <div className="divide-y divide-border-subtle">
              {workload.slice(0, 5).map((w) => {
                const loadPct = Math.min(100, Math.round((w.weeklyHours / 22) * 100));
                const variant =
                  w.status === "Overloaded"
                    ? "danger"
                    : w.status === "Underloaded"
                      ? "warning"
                      : "success";
                const barColor =
                  w.status === "Overloaded"
                    ? "bg-danger-solid"
                    : w.status === "Underloaded"
                      ? "bg-warning-solid"
                      : "bg-brand-600";

                return (
                  <div
                    key={w.id}
                    className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-row-hover transition-colors"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-neutral-900">
                          {w.facultyName}
                        </span>
                        <span className="text-[11px] text-neutral-500">· {w.designation}</span>
                      </div>
                      <p className="text-[11px] text-neutral-500 truncate">
                        {w.subjects.join(", ")}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="w-28 space-y-1">
                        <div className="flex justify-between text-[11px] tabular-nums">
                          <span className="text-neutral-500">Load</span>
                          <span className="font-mono font-semibold text-neutral-900">
                            {w.weeklyHours}h/wk
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-neutral-100 overflow-hidden">
                          <motion.div
                            className={`h-full rounded-full ${barColor}`}
                            initial={prefersReduced ? false : { width: 0 }}
                            animate={{ width: `${loadPct}%` }}
                            transition={{ duration: 0.5, ease: MOTION_EASINGS.easeOut }}
                          />
                        </div>
                      </div>
                      <div className="w-24 flex justify-end">
                        <StatusDot variant={variant} label={w.status} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pending Leave Sanctions Queue */}
          <div className="lg:col-span-4 rounded-[14px] bg-surface shadow-card overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-neutral-900 flex items-center gap-2">
                  <span>Leave sanctions</span>
                  <motion.span
                    key={pendingLeaves.length}
                    initial={prefersReduced ? false : { scale: 0.78, opacity: 0.7 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={MOTION_SPRINGS.badge}
                    className="inline-flex"
                  >
                    <Badge variant={pendingLeaves.length > 0 ? "warning" : "neutral"} size="sm">
                      {pendingLeaves.length}
                    </Badge>
                  </motion.span>
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">Pending HOD approval queue</p>
              </div>
              <Link href="/leaves" className="text-xs font-medium text-brand-700 hover:underline">
                All Leaves
              </Link>
            </div>

            {pendingLeaves.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={ClipboardList}
                  title="Queue cleared"
                  description="All faculty and student leave requests have been adjudicated."
                  compact
                />
              </div>
            ) : (
              <div className="divide-y divide-border-subtle">
                <AnimatePresence mode="popLayout" initial={false}>
                  {pendingLeaves.slice(0, 4).map((l) => (
                    <motion.div
                      key={l.id}
                      layout={!prefersReduced}
                      initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        prefersReduced
                          ? { opacity: 0 }
                          : {
                              opacity: 0,
                              scale: 0.96,
                              height: 0,
                              overflow: "hidden",
                              transition: MOTION_TRANSITIONS.exit,
                            }
                      }
                      transition={MOTION_TRANSITIONS.enter}
                      className="p-4 space-y-2.5 text-xs bg-surface"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-neutral-900">{l.applicantName}</p>
                          <p className="text-[11px] text-neutral-500 tabular-nums mt-0.5">
                            {l.days} day{l.days === 1 ? "" : "s"} · {formatShortDate(l.startDate)} –{" "}
                            {formatShortDate(l.endDate)}
                          </p>
                        </div>
                        <Badge variant="neutral" size="sm">
                          {l.leaveType}
                        </Badge>
                      </div>
                      <p className="text-xs text-neutral-600 line-clamp-2 leading-relaxed">
                        &ldquo;{l.reason}&rdquo;
                      </p>
                      <div className="flex items-center justify-end gap-2 pt-0.5">
                        <Button
                          size="xs"
                          variant="ghost"
                          icon={X}
                          onClick={() =>
                            updateLeaveStatus(l.id, "Rejected", "Declined due to lecture coverage")
                          }
                        >
                          Reject
                        </Button>
                        <Button
                          size="xs"
                          variant="primary"
                          icon={Check}
                          onClick={() => updateLeaveStatus(l.id, "Approved", "Sanctioned by HOD")}
                        >
                          Approve
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </StaggerItem>

      {/* Department Faculty Registry */}
      <StaggerItem>
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="section-title">Department faculty registry</h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                Teaching cadre, specializations, and session presence
              </p>
            </div>
            <Tabs
              items={filterTabs}
              activeId={facultyFilter}
              onChange={setFacultyFilter}
              layoutId="hod-faculty-filter"
            />
          </div>

          <DataTable
            data={filteredFaculty}
            columns={facultyColumns}
            keyExtractor={(f) => f.id}
            defaultPageSize={6}
            enableDensityToggle={false}
            enableColumnToggle={false}
            searchPlaceholder="Search faculty by name, ID, or course..."
            searchFilter={(f, q) =>
              f.name.toLowerCase().includes(q) ||
              f.empId.toLowerCase().includes(q) ||
              f.subjects.some((s) => s.toLowerCase().includes(q))
            }
          />
        </div>
      </StaggerItem>

      {/* Academic Intervention Watchlist */}
      <StaggerItem>
        <section className="rounded-[14px] bg-surface shadow-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border-subtle flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-warning shrink-0" strokeWidth={1.7} />
              <div>
                <h2 className="text-sm font-semibold text-neutral-900">
                  Students requiring academic intervention
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Students below {BUSINESS_RULES.attendance.cutoff}% attendance cutoff
                  or carrying active backlogs
                </p>
              </div>
            </div>
            <Link href="/mentoring" className="text-xs font-medium text-brand-700 hover:underline">
              Open Mentoring Console
            </Link>
          </div>

          {studentsAtRisk.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No students below cutoff"
                description="All students currently meet department attendance criteria."
                compact
              />
            </div>
          ) : (
            <div className="divide-y divide-border-subtle">
              {studentsAtRisk.slice(0, 5).map((s) => (
                <div
                  key={s.id}
                  className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs hover:bg-row-hover transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar src={s.avatar} name={s.name} size="xs" />
                    <div className="min-w-0">
                      <p className="font-medium text-neutral-900">{s.name}</p>
                      <p className="font-mono text-[11px] text-neutral-500">
                        {s.usn} · Sem {s.semester} ({s.section})
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-5 tabular-nums">
                    <div className="text-right">
                      <p className="text-[11px] text-neutral-400">Attendance</p>
                      <p className="font-mono font-semibold text-danger">{s.attendanceRate}%</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-neutral-400">CGPA</p>
                      <p className="font-mono font-semibold text-neutral-900">{s.cgpa}</p>
                    </div>
                    <div className="text-right hidden sm:block">
                      <p className="text-[11px] text-neutral-400">Backlogs</p>
                      <p className="font-mono text-neutral-700">{s.backlogs}</p>
                    </div>
                    <StatusDot variant="danger" label="Shortage" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </StaggerItem>
    </StaggerGroup>
  );
}
