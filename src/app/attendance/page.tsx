"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Briefcase,
  Search,
  Download,
  Filter,
  CheckCheck,
  AlertTriangle,
  Keyboard,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { getAttendanceColor } from "@/lib/utils";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { DataState } from "@/components/ui/DataState";
import { Avatar } from "@/components/ui/Avatar";
import { ATTENDANCE_RULES } from "@/lib/constants";
import { isValidAttendanceDate } from "@/lib/validation";

export default function AttendancePage() {
  const { studentList, subjects, attendanceRecords, markAttendance, markAllAttendance, showToast } =
    useDepartment();

  const [selectedSemester, setSelectedSemester] = useState<number>(5);
  const [selectedSection, setSelectedSection] = useState<string>("A");
  const [selectedSubject, setSelectedSubject] = useState<string>("CS501");
  const [selectedDate, setSelectedDate] = useState<string>("2026-09-04");
  const [searchFilter, setSearchFilter] = useState<string>("");
  const [focusedIndex, setFocusedIndex] = useState<number>(0);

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

  // Update URL search parameters when filters change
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

  // Fast-Path Keyboard Navigation: P = Present, A = Absent, L = Late, D/O = On Duty, Arrow navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't capture when typing in inputs/textareas
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }

      if (displayedStudents.length === 0) return;

      const currentStudent = displayedStudents[focusedIndex];
      if (!currentStudent) return;

      if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        markAttendance(currentStudent.id, "Present");
        setFocusedIndex((prev) => Math.min(displayedStudents.length - 1, prev + 1));
      } else if (e.key === "a" || e.key === "A") {
        e.preventDefault();
        markAttendance(currentStudent.id, "Absent");
        setFocusedIndex((prev) => Math.min(displayedStudents.length - 1, prev + 1));
      } else if (e.key === "l" || e.key === "L") {
        e.preventDefault();
        markAttendance(currentStudent.id, "Late");
        setFocusedIndex((prev) => Math.min(displayedStudents.length - 1, prev + 1));
      } else if (e.key === "d" || e.key === "D" || e.key === "o" || e.key === "O") {
        e.preventDefault();
        markAttendance(currentStudent.id, "On Duty");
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
  }, [displayedStudents, focusedIndex, markAttendance]);

  // Bulk invert / toggle absentees
  const toggleAbsentees = () => {
    classStudents.forEach((s) => {
      const current = attendanceRecords[s.id] || "Present";
      markAttendance(s.id, current === "Present" ? "Absent" : "Present");
    });
    showToast("Absentees Inverted", "Inverted attendance statuses for all students in register.");
  };

  const totalInClass = classStudents.length;
  const presentCount = classStudents.filter((s) => (attendanceRecords[s.id] || "Present") === "Present").length;
  const absentCount = classStudents.filter((s) => attendanceRecords[s.id] === "Absent").length;
  const lateCount = classStudents.filter((s) => attendanceRecords[s.id] === "Late").length;
  const odCount = classStudents.filter((s) => attendanceRecords[s.id] === "On Duty").length;
  const percentage = totalInClass > 0 ? Math.round(((presentCount + odCount) / totalInClass) * 100) : 0;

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
    link.setAttribute("download", `Attendance_${selectedSubject}_Sem${selectedSemester}${selectedSection}_${selectedDate}.csv`);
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
            markAttendance(id, status as any);
          });
          showToast("Changes Reverted", "Attendance sheet restored to previous state.", "info");
        },
      }
    );
  };

  return (
    <div className="space-y-5 animate-fade-in font-sans text-neutral-800">
      <Breadcrumbs
        items={[
          { label: "Teaching & Academics", href: "/attendance" },
          { label: "Lecture Attendance Session" },
        ]}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 pb-4">
        <div>
          <h1 className="page-title">
            Lecture Attendance Session
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Record lecture presence, track compliance against 75% cutoff, and export semester log sheets.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" icon={Download} onClick={handleExportCSV}>
            Export CSV
          </Button>
          <Button variant="primary" size="sm" icon={CheckCheck} onClick={handleSaveAttendance}>
            Save Attendance
          </Button>
        </div>
      </div>

      {/* Session Controls Card */}
      <div className="p-4 bg-surface border border-neutral-200 rounded-[10px]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="overline-label block mb-1">
              Semester
            </label>
            <select
              value={selectedSemester}
              onChange={(e) => handleSemesterChange(Number(e.target.value))}
              className="w-full h-9 px-3 text-xs bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 font-medium"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={sem}>
                  Semester {sem} (B.Tech CSE)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="overline-label block mb-1">
              Section
            </label>
            <select
              value={selectedSection}
              onChange={(e) => handleSectionChange(e.target.value)}
              className="w-full h-9 px-3 text-xs bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 font-medium"
            >
              <option value="A">Section A (Room CS-201)</option>
              <option value="B">Section B (Room CS-202)</option>
              <option value="C">Section C (Room CS-203)</option>
            </select>
          </div>

          <div>
            <label className="overline-label block mb-1">
              Subject / Course
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => handleSubjectChange(e.target.value)}
              className="w-full h-9 px-3 text-xs bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 font-medium"
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.code}>
                  {sub.code}: {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="overline-label block mb-1">
              Session Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                const val = e.target.value;
                if (!isValidAttendanceDate(val)) {
                  showToast("Future Date Prohibited", "Attendance cannot be recorded for dates in the future.", "error");
                  return;
                }
                setSelectedDate(val);
              }}
              className="w-full h-9 px-3 text-xs bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 font-medium"
            />
          </div>
        </div>

        {/* Live Session Counter & Fast Actions */}
        <div className="mt-3.5 pt-3 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-neutral-700 tabular-nums">
              Roster: {totalInClass} Students
            </span>
            <span className="text-neutral-300">•</span>
            <span className="text-success font-medium tabular-nums">
              Present: {presentCount}
            </span>
            <span className="text-danger font-medium tabular-nums">
              Absent: {absentCount}
            </span>
            <span className="text-warning font-medium tabular-nums">
              Late: {lateCount}
            </span>
            <span className="text-info font-medium tabular-nums">
              On Duty: {odCount}
            </span>
            <span className="text-neutral-300">•</span>
            <span className="font-semibold text-neutral-900 tabular-nums">
              Attendance: {percentage}%
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <Button
              size="xs"
              variant="outline"
              onClick={() => markAllAttendance("Present")}
            >
              Mark All Present
            </Button>
            <Button
              size="xs"
              variant="outline"
              onClick={toggleAbsentees}
            >
              Toggle Absentees
            </Button>
            <Button
              size="xs"
              variant="outline"
              onClick={() => markAllAttendance("Absent")}
            >
              Clear / All Absent
            </Button>
          </div>
        </div>
      </div>

      {/* Fast Keyboard Hint Banner */}
      <div className="flex items-center justify-between px-3.5 py-2.5 bg-brand-50 border border-brand-100 rounded-[6px] text-xs text-neutral-800">
        <div className="flex items-center gap-2">
          <Keyboard className="w-3.5 h-3.5 text-brand-700 shrink-0" />
          <span>
            <strong className="font-semibold text-brand-800">Keyboard Fast Path:</strong> Press <kbd className="px-1.5 py-0.5 bg-surface border border-brand-100 rounded-[4px] font-mono font-semibold text-[10px]">P</kbd> for Present, <kbd className="px-1.5 py-0.5 bg-surface border border-brand-100 rounded-[4px] font-mono font-semibold text-[10px]">A</kbd> for Absent, <kbd className="px-1.5 py-0.5 bg-surface border border-brand-100 rounded-[4px] font-mono font-semibold text-[10px]">L</kbd> for Late, <kbd className="px-1.5 py-0.5 bg-surface border border-brand-100 rounded-[4px] font-mono font-semibold text-[10px]">O</kbd> for On-Duty, <kbd className="px-1.5 py-0.5 bg-surface border border-brand-100 rounded-[4px] font-mono font-semibold text-[10px]">↓</kbd> / <kbd className="px-1.5 py-0.5 bg-surface border border-brand-100 rounded-[4px] font-mono font-semibold text-[10px]">↑</kbd> to navigate rows.
          </span>
        </div>
        <span className="text-neutral-500 font-mono text-[11px] hidden sm:inline tabular-nums">Active Row: #{focusedIndex + 1}</span>
      </div>

      {/* Quick Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="relative w-full sm:max-w-xs">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Search student or USN..."
            className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600 placeholder:text-neutral-400"
          />
        </div>
        <p className="text-[11px] text-neutral-500 font-mono tabular-nums whitespace-nowrap">
          Showing {displayedStudents.length} of {totalInClass} enrolled
        </p>
      </div>

      {/* Roster Table with DataState */}
      <DataState
        isEmpty={displayedStudents.length === 0}
        emptyTitle="No Students Found"
        emptyDescription={`No student records match the search "${searchFilter}" in Semester ${selectedSemester} (${selectedSection}).`}
        emptyActionLabel="Clear Search Filter"
        onEmptyAction={() => setSearchFilter("")}
        skeletonRows={6}
        skeletonColumns={5}
      >
        <div className="bg-surface rounded-[10px] border border-neutral-200 overflow-hidden">
          <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 z-10 bg-surface-subtle border-b border-neutral-200 text-neutral-500 font-semibold uppercase text-[11px] tracking-[0.06em]">
                <tr>
                  <th className="py-2.5 px-3.5 w-12 text-center whitespace-nowrap">#</th>
                  <th className="py-2.5 px-3.5 whitespace-nowrap">Student Name</th>
                  <th className="py-2.5 px-3.5 whitespace-nowrap">Roll No / USN</th>
                  <th className="py-2.5 px-3.5 whitespace-nowrap">Cumulative Rate</th>
                  <th className="py-2.5 px-3.5 text-center whitespace-nowrap">Session Attendance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 font-normal">
                {displayedStudents.map((s, idx) => {
                  const currentStatus = attendanceRecords[s.id] || "Present";
                  const isUnderCutoff = s.attendanceRate < 75.0;
                  const isFocused = idx === focusedIndex;

                  return (
                    <tr
                      key={s.id}
                      onClick={() => setFocusedIndex(idx)}
                      className={`h-11 transition-colors cursor-pointer ${
                        isFocused
                          ? "bg-brand-50 ring-1 ring-inset ring-brand-500"
                          : "hover:bg-row-hover"
                      }`}
                    >
                      <td className="py-2.5 px-3.5 font-mono text-neutral-400 text-center tabular-nums">
                        {idx + 1}
                      </td>

                      <td className="py-2.5 px-3.5">
                        <div className="flex items-center gap-2.5">
                          <Avatar src={s.avatar} name={s.name} size="xs" shape="control" />
                          <div>
                            <p className="font-medium text-neutral-900 whitespace-nowrap">{s.name}</p>
                            <p className="text-[11px] text-neutral-500">Sec {s.section}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-3.5 font-mono font-medium text-neutral-700 whitespace-nowrap">
                        {s.usn}
                      </td>

                      <td className="py-2.5 px-3.5 whitespace-nowrap">
                        <Badge
                          variant={isUnderCutoff ? "danger" : s.attendanceRate < 85 ? "warning" : "success"}
                          size="sm"
                          dot
                        >
                          {s.attendanceRate}%
                        </Badge>
                      </td>

                      <td className="py-2.5 px-3.5">
                        <div className="flex items-center justify-center gap-1 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => markAttendance(s.id, "Present")}
                            className={`px-2.5 py-1 rounded-[6px] text-xs font-medium transition-colors ${
                              currentStatus === "Present"
                                ? "bg-success-solid text-white"
                                : "bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
                            }`}
                          >
                            Present
                          </button>
                          <button
                            type="button"
                            onClick={() => markAttendance(s.id, "Absent")}
                            className={`px-2.5 py-1 rounded-[6px] text-xs font-medium transition-colors ${
                              currentStatus === "Absent"
                                ? "bg-danger-solid text-white"
                                : "bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
                            }`}
                          >
                            Absent
                          </button>
                          <button
                            type="button"
                            onClick={() => markAttendance(s.id, "Late")}
                            className={`px-2.5 py-1 rounded-[6px] text-xs font-medium transition-colors ${
                              currentStatus === "Late"
                                ? "bg-warning-solid text-white"
                                : "bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
                            }`}
                          >
                            Late
                          </button>
                          <button
                            type="button"
                            onClick={() => markAttendance(s.id, "On Duty")}
                            className={`px-2.5 py-1 rounded-[6px] text-xs font-medium transition-colors ${
                              currentStatus === "On Duty"
                                ? "bg-info-solid text-white"
                                : "bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
                            }`}
                          >
                            On Duty
                          </button>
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
    </div>
  );
}
