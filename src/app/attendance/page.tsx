"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  Download,
  CheckCheck,
  Check,
  Keyboard,
  FileText,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StatusDot } from "@/components/ui/StatusDot";
import { InlineCallout } from "@/components/ui/InlineCallout";
import { DataState } from "@/components/ui/DataState";
import { Avatar } from "@/components/ui/Avatar";
import { StaggerGroup, StaggerItem, CountUpNumber } from "@/components/ui/Motion";
import { AttendanceRadial } from "@/components/charts/AttendanceRadial";
import {
  AttendanceCalculator,
  CourseAttendanceItem,
} from "@/components/charts/AttendanceCalculator";
import { AttendanceHeatmap } from "@/components/charts/AttendanceHeatmap";
import { ATTENDANCE_RULES } from "@/lib/constants";
import { isValidAttendanceDate } from "@/lib/validation";

export default function AttendancePage() {
  const {
    authUser,
    activePortal,
    studentList,
    studentAttendance,
    subjects,
    attendanceRecords,
    markAttendance,
    markAllAttendance,
    showToast,
  } = useDepartment();

  const [selectedSemester, setSelectedSemester] = useState<number>(5);
  const [selectedSection, setSelectedSection] = useState<string>("A");
  const [selectedSubject, setSelectedSubject] = useState<string>(subjects[0]?.code || "");
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const [searchFilter, setSearchFilter] = useState<string>("");
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const [sweepingWave, setSweepingWave] = useState(false);
  const [recentlyChangedRowId, setRecentlyChangedRowId] = useState<string | null>(null);
  const [dateErrorShake, setDateErrorShake] = useState(false);

  const triggerMarkOne = useCallback(
    (studentId: string, status: "Present" | "Absent" | "Late" | "On Duty") => {
      markAttendance(studentId, status);
      setRecentlyChangedRowId(studentId);
      setTimeout(() => {
        setRecentlyChangedRowId((prev) => (prev === studentId ? null : prev));
      }, 420);
    },
    [markAttendance]
  );

  const triggerMarkAllPresent = () => {
    setSweepingWave(true);
    markAllAttendance("Present");
    setTimeout(() => setSweepingWave(false), 450);
  };

  // Sync with URL query parameters on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const sem = params.get("sem");
      const sec = params.get("sec");
      const sub = params.get("sub");
      if (sem) setSelectedSemester(Number(sem));
      if (sec) setSelectedSection(sec);
      if (sub) setSelectedSubject(sub);
    }
  }, []);

  const updateUrlParams = useCallback((sem: number, sec: string, sub: string) => {
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("sem", String(sem));
      url.searchParams.set("sec", sec);
      url.searchParams.set("sub", sub);
      window.history.replaceState({}, "", url.toString());
    }
  }, []);

  const handleSemesterChange = (sem: number) => {
    setSelectedSemester(sem);
    updateUrlParams(sem, selectedSection, selectedSubject);
  };

  const handleSectionChange = (sec: string) => {
    setSelectedSection(sec);
    updateUrlParams(selectedSemester, sec, selectedSubject);
  };

  const handleSubjectChange = (sub: string) => {
    setSelectedSubject(sub);
    updateUrlParams(selectedSemester, selectedSection, sub);
  };

  const classStudents = studentList.filter(
    (s) => s.semester === selectedSemester && s.section === selectedSection
  );

  const displayedStudents = classStudents.filter(
    (s) =>
      !searchFilter ||
      s.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      s.usn.toLowerCase().includes(searchFilter.toLowerCase())
  );

  // Fast-Path Keyboard Navigation for Faculty/HOD/Admin roster mode
  useEffect(() => {
    if (activePortal === "Student") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((window as unknown as { __csexChordPending?: boolean }).__csexChordPending) return;
      if (displayedStudents.length === 0) return;

      const currentStudent = displayedStudents[focusedIndex];
      if (!currentStudent) return;

      if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        triggerMarkOne(currentStudent.id, "Present");
        setFocusedIndex((prev) => Math.min(displayedStudents.length - 1, prev + 1));
      } else if (e.key === "a" || e.key === "A") {
        e.preventDefault();
        triggerMarkOne(currentStudent.id, "Absent");
        setFocusedIndex((prev) => Math.min(displayedStudents.length - 1, prev + 1));
      } else if (e.key === "l" || e.key === "L") {
        e.preventDefault();
        triggerMarkOne(currentStudent.id, "Late");
        setFocusedIndex((prev) => Math.min(displayedStudents.length - 1, prev + 1));
      } else if (e.key === "d" || e.key === "D" || e.key === "o" || e.key === "O") {
        e.preventDefault();
        triggerMarkOne(currentStudent.id, "On Duty");
        setFocusedIndex((prev) => Math.min(displayedStudents.length - 1, prev + 1));
      } else if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        setFocusedIndex((prev) => Math.min(displayedStudents.length - 1, prev + 1));
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        setFocusedIndex((prev) => Math.max(0, prev - 1));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activePortal, displayedStudents, focusedIndex, triggerMarkOne]);

  // Student Self-Service Attendance View
  if (activePortal === "Student") {
    const groupedMap = new Map<
      string,
      { code: string; name: string; faculty: string; attended: number; classesHeld: number }
    >();
    for (const rec of studentAttendance) {
      const item = groupedMap.get(rec.subjectCode) || {
        code: rec.subjectCode,
        name: rec.subjectName,
        faculty: rec.facultyName,
        attended: 0,
        classesHeld: 0,
      };
      item.classesHeld += 1;
      if (rec.status === "Present" || rec.status === "On Duty" || rec.status === "Late") {
        item.attended += 1;
      }
      groupedMap.set(rec.subjectCode, item);
    }
    const studentCourses: CourseAttendanceItem[] = Array.from(groupedMap.values()).map((c) => ({
      ...c,
      percentage: c.classesHeld > 0 ? Number(((c.attended / c.classesHeld) * 100).toFixed(1)) : 0,
    }));

    const totalAttended = studentCourses.reduce((a, c) => a + c.attended, 0);
    const totalHeld = studentCourses.reduce((a, c) => a + c.classesHeld, 0);
    const overallPct = totalHeld > 0 ? Number(((totalAttended / totalHeld) * 100).toFixed(1)) : 0;
    const shortageCourse = studentCourses.find((c) => c.percentage < ATTENDANCE_RULES.cutoff);

    return (
      <StaggerGroup className="space-y-6 font-sans">
        <StaggerItem>
          <PageHeader
            breadcrumbs={[{ label: "Academics" }, { label: "My Attendance" }]}
            title="Attendance Record & Shortage Monitor"
            subtitle="Live per-subject attendance, daily session log, and safe-miss simulator."
            meta={
              <span className="font-mono text-xs text-neutral-600">
                USN: {authUser?.loginId || "-"}
              </span>
            }
            actions={
              <Link href="/leaves">
                <Button variant="primary" size="sm" icon={FileText}>
                  Submit On-Duty / Medical Slip
                </Button>
              </Link>
            }
          />
        </StaggerItem>

        {shortageCourse && (
          <StaggerItem>
            <InlineCallout
              id={`student-attendance-${shortageCourse.code}`}
              severity="warning"
              title={`${shortageCourse.code} ${shortageCourse.name} at ${shortageCourse.percentage}%`}
              metric={`${shortageCourse.attended} / ${shortageCourse.classesHeld} lectures`}
              description={`Standing is below the mandatory ${ATTENDANCE_RULES.cutoff}% institutional cutoff.`}
              actionLabel="Apply On-Duty Leave"
              actionHref="/leaves"
            />
          </StaggerItem>
        )}

        <StaggerItem>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-5 bento-card bg-surface p-6 flex flex-col items-center justify-center gap-4">
              <div className="w-full flex items-center justify-between">
                <span className="overline-label">Aggregate Standing</span>
                <StatusDot
                  variant={overallPct >= ATTENDANCE_RULES.cutoff ? "success" : "neutral"}
                  label={totalHeld > 0 ? (overallPct >= 75 ? "CIE Eligible" : "Below Cutoff") : "No sessions"}
                />
              </div>
              <AttendanceRadial
                percentage={overallPct}
                attended={totalAttended}
                held={totalHeld}
                size={190}
                strokeWidth={13}
              />
              <p className="text-xs text-neutral-500 text-center max-w-xs leading-relaxed">
                Combined across {studentCourses.length} registered course(s) (threshold:{" "}
                {ATTENDANCE_RULES.cutoff}%).
              </p>
            </div>

            <div className="lg:col-span-7 bento-card bg-surface p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-neutral-900">
                    What-if class simulator &amp; course breakdown
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Test attending or missing upcoming classes before deciding leave plans
                  </p>
                </div>
                <Badge variant="brand">75% Cutoff Line</Badge>
              </div>
              {studentCourses.length === 0 ? (
                <p className="text-xs text-neutral-500 py-8 text-center">
                  No attendance sessions recorded yet for your account.
                </p>
              ) : (
                <AttendanceCalculator courses={studentCourses} interactive linkSubjects />
              )}
            </div>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="bento-card bg-surface p-5 sm:p-6 space-y-3">
            <div>
              <h2 className="text-sm font-semibold text-neutral-900">
                Daily session heatmap
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                Inspect lectures attended vs scheduled across instructional days
              </p>
            </div>
            <AttendanceHeatmap />
          </div>
        </StaggerItem>
      </StaggerGroup>
    );
  }

  // Faculty / HOD / Admin Classroom Roster Marking View
  const toggleAbsentees = () => {
    classStudents.forEach((s) => {
      const current = attendanceRecords[s.id] || "Present";
      markAttendance(s.id, current === "Present" ? "Absent" : "Present");
    });
    showToast("Absentees Inverted", "Inverted attendance statuses for all students in register.");
  };

  const totalInClass = classStudents.length;
  const presentCount = classStudents.filter(
    (s) => (attendanceRecords[s.id] || "Present") === "Present"
  ).length;
  const absentCount = classStudents.filter((s) => attendanceRecords[s.id] === "Absent").length;
  const lateCount = classStudents.filter((s) => attendanceRecords[s.id] === "Late").length;
  const odCount = classStudents.filter((s) => attendanceRecords[s.id] === "On Duty").length;
  const percentage =
    totalInClass > 0 ? Math.round(((presentCount + odCount) / totalInClass) * 100) : 0;

  const handleExportCSV = () => {
    const rows = [
      ["USN", "Student Name", "Semester", "Section", "Date", "Subject", "Status"],
      ...classStudents.map((s) => [
        s.usn,
        s.name,
        s.semester,
        s.section,
        selectedDate,
        selectedSubject,
        attendanceRecords[s.id] || "Present",
      ]),
    ];
    const csvContent = "data:text/csv;charset=utf-8," + rows.map((e) => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Attendance_${selectedSubject}_Sem${selectedSemester}${selectedSection}_${selectedDate}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Report Exported", "Attendance CSV report downloaded successfully.");
  };

  const handleSaveAttendance = () => {
    const previousSnapshot = { ...attendanceRecords };
    showToast(
      "Attendance Recorded",
      `Saved ${classStudents.length} records for ${selectedSubject} on ${selectedDate} (${percentage}% present).`,
      "success",
      {
        label: "Undo",
        onUndo: () => {
          Object.entries(previousSnapshot).forEach(([id, status]) => {
            markAttendance(id, status);
          });
          showToast("Changes Reverted", "Attendance sheet restored to previous state.", "info");
        },
      }
    );
  };

  return (
    <StaggerGroup className="space-y-5 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[
            { label: "Teaching & Academics", href: "/attendance" },
            { label: "Lecture Attendance Session" },
          ]}
          title="Lecture Attendance Session"
          subtitle="Record lecture presence, track compliance against 75% cutoff, and export semester log sheets."
          actions={
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" icon={Download} onClick={handleExportCSV}>
                Export CSV
              </Button>
              <Button variant="primary" size="sm" icon={CheckCheck} onClick={handleSaveAttendance}>
                Save Attendance
              </Button>
            </div>
          }
        />
      </StaggerItem>

      {/* Session Controls Card */}
      <StaggerItem>
        <div className="bento-card p-4 sm:p-5 bg-surface space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="overline-label block mb-1.5">Semester</label>
              <select
                value={selectedSemester}
                onChange={(e) => handleSemesterChange(Number(e.target.value))}
                className="w-full h-9 px-3 text-xs bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] focus:outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] font-medium"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem} (B.Tech CSE)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="overline-label block mb-1.5">Section</label>
              <select
                value={selectedSection}
                onChange={(e) => handleSectionChange(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] focus:outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] font-medium"
              >
                <option value="A">Section A (Room CS-201)</option>
                <option value="B">Section B (Room CS-202)</option>
                <option value="C">Section C (Room CS-203)</option>
              </select>
            </div>

            <div>
              <label className="overline-label block mb-1.5">Subject / Course</label>
              <select
                value={selectedSubject}
                onChange={(e) => handleSubjectChange(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] focus:outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] font-medium"
              >
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.code}>
                    {sub.code}: {sub.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="overline-label block mb-1.5">Session Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  const val = e.target.value;
                  if (!isValidAttendanceDate(val)) {
                    setDateErrorShake(true);
                    setTimeout(() => setDateErrorShake(false), 300);
                    showToast(
                      "Future Date Prohibited",
                      "Attendance cannot be recorded for dates in the future.",
                      "error"
                    );
                    return;
                  }
                  setSelectedDate(val);
                }}
                className={`w-full h-9 px-3 text-xs bg-surface text-neutral-900 border rounded-[8px] focus:outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] font-medium transition-colors duration-150 ${
                  dateErrorShake
                    ? "border-danger motion-shake"
                    : "border-neutral-300"
                }`}
              />
            </div>
          </div>

          <div className="pt-3.5 border-t border-border-subtle flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-3 tabular-nums">
              <span className="font-semibold text-neutral-800">
                Roster: {totalInClass} Students
              </span>
              <span className="text-neutral-300">·</span>
              <span className="inline-flex items-center gap-1 text-success font-medium">
                Present: <CountUpNumber value={presentCount} />
              </span>
              <span className="inline-flex items-center gap-1 text-danger font-medium">
                Absent: <CountUpNumber value={absentCount} />
              </span>
              <span className="inline-flex items-center gap-1 text-warning font-medium">
                Late: <CountUpNumber value={lateCount} />
              </span>
              <span className="inline-flex items-center gap-1 text-info font-medium">
                On Duty: <CountUpNumber value={odCount} />
              </span>
              <span className="text-neutral-300">·</span>
              <span className="font-mono font-semibold text-neutral-900">
                Attendance: <CountUpNumber value={percentage} suffix="%" />
              </span>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <Button size="xs" variant="secondary" onClick={triggerMarkAllPresent}>
                Mark All Present
              </Button>
              <Button size="xs" variant="secondary" onClick={toggleAbsentees}>
                Toggle Absentees
              </Button>
              <Button size="xs" variant="ghost" onClick={() => markAllAttendance("Absent")}>
                Clear / All Absent
              </Button>
            </div>
          </div>
        </div>
      </StaggerItem>

      {/* Keyboard Fast Path Bar */}
      <StaggerItem>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-brand-50/75 border border-brand-100 rounded-[10px] text-xs text-neutral-800">
          <div className="flex items-center gap-2">
            <Keyboard className="w-3.5 h-3.5 text-brand-700 shrink-0" />
            <span>
              <strong className="font-semibold text-brand-800">Keyboard Fast Path:</strong> Press{" "}
              <kbd className="px-1.5 py-0.5 bg-surface border border-brand-100 rounded-[4px] font-mono font-semibold text-[10px]">
                P
              </kbd>{" "}
              Present,{" "}
              <kbd className="px-1.5 py-0.5 bg-surface border border-brand-100 rounded-[4px] font-mono font-semibold text-[10px]">
                A
              </kbd>{" "}
              Absent,{" "}
              <kbd className="px-1.5 py-0.5 bg-surface border border-brand-100 rounded-[4px] font-mono font-semibold text-[10px]">
                L
              </kbd>{" "}
              Late,{" "}
              <kbd className="px-1.5 py-0.5 bg-surface border border-brand-100 rounded-[4px] font-mono font-semibold text-[10px]">
                O
              </kbd>{" "}
              On-Duty,{" "}
              <kbd className="px-1.5 py-0.5 bg-surface border border-brand-100 rounded-[4px] font-mono font-semibold text-[10px]">
                ↓
              </kbd>{" "}
              /{" "}
              <kbd className="px-1.5 py-0.5 bg-surface border border-brand-100 rounded-[4px] font-mono font-semibold text-[10px]">
                ↑
              </kbd>{" "}
              to move rows.
            </span>
          </div>
          <span className="text-neutral-500 font-mono text-[11px] tabular-nums">
            Active Row: #{focusedIndex + 1}
          </span>
        </div>
      </StaggerItem>

      {/* Quick Search */}
      <StaggerItem>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="relative w-full sm:max-w-xs">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search student or USN..."
              className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] focus:outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] placeholder:text-neutral-400"
            />
          </div>
          <p className="text-[11px] text-neutral-500 font-mono tabular-nums whitespace-nowrap">
            Showing {displayedStudents.length} of {totalInClass} enrolled
          </p>
        </div>
      </StaggerItem>

      {/* Roster Table */}
      <StaggerItem>
        <DataState
          isEmpty={displayedStudents.length === 0}
          emptyTitle="No Students Found"
          emptyDescription={`No student records match "${searchFilter}" in Semester ${selectedSemester} (${selectedSection}).`}
          emptyActionLabel="Clear Search Filter"
          onEmptyAction={() => setSearchFilter("")}
          skeletonRows={6}
          skeletonColumns={5}
        >
          <div className="rounded-[14px] bg-surface shadow-card overflow-hidden">
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 z-10 bg-surface-subtle border-b border-border-subtle text-neutral-500 font-semibold uppercase text-[11px] tracking-[0.06em]">
                  <tr>
                    <th className="py-2.5 px-3.5 w-12 text-center whitespace-nowrap">#</th>
                    <th className="py-2.5 px-3.5 whitespace-nowrap">Student Name</th>
                    <th className="py-2.5 px-3.5 whitespace-nowrap">Roll No / USN</th>
                    <th className="py-2.5 px-3.5 whitespace-nowrap">Cumulative Rate</th>
                    <th className="py-2.5 px-3.5 text-center whitespace-nowrap">
                      Session Attendance Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle font-normal">
                  {displayedStudents.map((s, idx) => {
                    const currentStatus = attendanceRecords[s.id] || "Present";
                    const isUnderCutoff = s.attendanceRate < ATTENDANCE_RULES.cutoff;
                    const isFocused = idx === focusedIndex;
                    const justChanged = recentlyChangedRowId === s.id;
                    const washClass =
                      sweepingWave
                        ? "bg-success-bg/40"
                        : justChanged
                          ? currentStatus === "Present"
                            ? "bg-success-bg/45"
                            : currentStatus === "Absent"
                              ? "bg-danger-bg/40"
                              : currentStatus === "Late"
                                ? "bg-warning-bg/40"
                                : "bg-info-bg/40"
                          : "";

                    return (
                      <tr
                        key={s.id}
                        onClick={() => setFocusedIndex(idx)}
                        style={
                          sweepingWave
                            ? { transitionDelay: `${Math.min(idx, 12) * 18}ms` }
                            : undefined
                        }
                        className={`h-12 transition-colors duration-200 cursor-pointer ${
                          isFocused
                            ? "bg-brand-50/70 ring-1 ring-inset ring-brand-500"
                            : washClass || "hover:bg-row-hover"
                        }`}
                      >
                        <td className="py-2.5 px-3.5 font-mono text-neutral-400 text-center tabular-nums">
                          {idx + 1}
                        </td>

                        <td className="py-2.5 px-3.5">
                          <div className="flex items-center gap-2.5">
                            <Avatar src={s.avatar} name={s.name} size="xs" shape="control" />
                            <div>
                              <p className="font-medium text-neutral-900 whitespace-nowrap">
                                {s.name}
                              </p>
                              <p className="text-[11px] text-neutral-500">Sec {s.section}</p>
                            </div>
                          </div>
                        </td>

                        <td className="py-2.5 px-3.5 font-mono font-medium text-neutral-700 whitespace-nowrap">
                          {s.usn}
                        </td>

                        <td className="py-2.5 px-3.5 whitespace-nowrap">
                          <StatusDot
                            variant={
                              isUnderCutoff
                                ? "danger"
                                : s.attendanceRate < ATTENDANCE_RULES.healthy
                                  ? "warning"
                                  : "success"
                            }
                            label={`${s.attendanceRate}%`}
                          />
                        </td>

                        <td className="py-2.5 px-3.5">
                          <div className="flex items-center justify-center gap-1 whitespace-nowrap">
                            {(["Present", "Absent", "Late", "On Duty"] as const).map((state) => {
                              const active = currentStatus === state;
                              const activeStyle =
                                state === "Present"
                                  ? "bg-success-solid text-white"
                                  : state === "Absent"
                                    ? "bg-danger-solid text-white"
                                    : state === "Late"
                                      ? "bg-warning-solid text-white"
                                      : "bg-info-solid text-white";
                              return (
                                <button
                                  key={state}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    triggerMarkOne(s.id, state);
                                  }}
                                  className={`px-2.5 py-1.5 min-h-[34px] rounded-[6px] text-xs font-medium inline-flex items-center gap-1 transition-all duration-150 active:scale-95 ${
                                    active
                                      ? activeStyle
                                      : "bg-surface-subtle hover:bg-neutral-100 text-neutral-700"
                                  }`}
                                >
                                  {active && (
                                    <Check
                                      className="w-3 h-3 shrink-0 animate-fade-in"
                                      strokeWidth={2.2}
                                    />
                                  )}
                                  <span>{state}</span>
                                </button>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </DataState>
      </StaggerItem>
    </StaggerGroup>
  );
}
