"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  FileCheck,
  Printer,
  Calendar,
  MapPin,
  Clock,
  CheckCircle2,
  Check,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { StatCard } from "@/components/ui/StatCard";
import { Tabs } from "@/components/ui/Tabs";
import { Modal } from "@/components/ui/Modal";
import { Avatar } from "@/components/ui/Avatar";
import { StaggerGroup, StaggerItem, CountUpNumber } from "@/components/ui/Motion";
import { getGradeBadge } from "@/lib/utils";
import { formatShortDate } from "@/lib/tokens";
import { MOTION_TRANSITIONS } from "@/lib/motion";

const UPCOMING_EXAMS: Array<{
  code: string;
  subject: string;
  exam: string;
  date: string;
  time: string;
  room: string;
  seat: string;
  attendanceOk: boolean;
}> = [];

export default function ExamsPage() {
  const { authUser, department, studentList, subjects, activePortal, showToast } = useDepartment();

  const prefersReduced = useReducedMotion();
  const [modeTab, setModeTab] = useState<string>(
    activePortal === "Student" ? "schedule" : "evaluation"
  );
  const [activeExamTab, setActiveExamTab] = useState("CIE-1");
  const [selectedSubject, setSelectedSubject] = useState("CS501");
  const [hallTicketOpen, setHallTicketOpen] = useState(false);
  const [savedRowIds, setSavedRowIds] = useState<Record<string, boolean>>({});
  const [shakeCellKey, setShakeCellKey] = useState<string | null>(null);

  const [marksData, setMarksData] = useState<Record<string, { internal: number; external: number }>>(
    () => {
      const initial: Record<string, { internal: number; external: number }> = {};
      studentList.forEach((s, idx) => {
        const base = Math.min(48, Math.max(22, Math.round(s.cgpa * 4.9)));
        initial[s.id] = {
          internal: base,
          external: Math.min(50, base + (idx % 3 === 0 ? 2 : -2)),
        };
      });
      return initial;
    }
  );

  const handleMarkChange = (studentId: string, type: "internal" | "external", value: number) => {
    const outOfRange = Number.isNaN(value) || value < 0 || value > 50;
    if (outOfRange) {
      const cellKey = `${studentId}-${type}`;
      setShakeCellKey(cellKey);
      setTimeout(() => {
        setShakeCellKey((prev) => (prev === cellKey ? null : prev));
      }, 280);
    }
    const clamped = Math.min(50, Math.max(0, Number.isNaN(value) ? 0 : value));
    setMarksData((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [type]: clamped,
      },
    }));
    setSavedRowIds((prev) => ({ ...prev, [studentId]: true }));
    setTimeout(() => {
      setSavedRowIds((prev) => {
        if (!prev[studentId]) return prev;
        const copy = { ...prev };
        delete copy[studentId];
        return copy;
      });
    }, 1100);
  };

  const calculateGrade = (total: number) => {
    if (total >= 90) return { grade: "O", points: 10 };
    if (total >= 80) return { grade: "A+", points: 9 };
    if (total >= 70) return { grade: "A", points: 8 };
    if (total >= 60) return { grade: "B+", points: 7 };
    if (total >= 50) return { grade: "B", points: 6 };
    if (total >= 40) return { grade: "C", points: 5 };
    return { grade: "F", points: 0 };
  };

  const classStudents = useMemo(
    () => studentList.filter((s) => s.semester === 5 && s.section === "A"),
    [studentList]
  );

  const results = useMemo(
    () =>
      classStudents.map((s) => {
        const m = marksData[s.id] || { internal: 40, external: 40 };
        const total = m.internal + m.external;
        const gradeInfo = calculateGrade(total);
        return {
          student: s,
          internal: m.internal,
          external: m.external,
          total,
          ...gradeInfo,
        };
      }),
    [classStudents, marksData]
  );

  const passCount = results.filter((r) => r.grade !== "F").length;
  const passPercent = results.length > 0 ? Math.round((passCount / results.length) * 100) : 100;
  const avgScore =
    results.length > 0
      ? (results.reduce((acc, r) => acc + r.total, 0) / results.length).toFixed(1)
      : "0";

  const topResult = useMemo(() => {
    if (results.length === 0) return null;
    return results.reduce((best, r) => (r.total > best.total ? r : best), results[0]);
  }, [results]);

  const handleSaveMarks = () => {
    showToast("Marks Published", `Updated marks evaluation for ${selectedSubject} (${activeExamTab}).`);
  };

  return (
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Examinations" }, { label: "Examinations & Marks" }]}
          title="Examinations & Grade Ledger"
          subtitle="Schedule, VTU/NIT hall ticket issuance, CIE internal assessments, and moderation ledger."
          meta={<Badge variant="brand">Evaluation Cell</Badge>}
          actions={
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" icon={Printer} onClick={() => setHallTicketOpen(true)}>
                Hall Ticket
              </Button>
              {activePortal !== "Student" && (
                <Button variant="primary" size="sm" icon={FileCheck} onClick={handleSaveMarks}>
                  Publish Evaluated Marks
                </Button>
              )}
            </div>
          }
        />
      </StaggerItem>

      <StaggerItem>
        <Tabs
          items={[
            { id: "schedule", label: "Schedule & Hall Ticket", count: UPCOMING_EXAMS.length },
            {
              id: "evaluation",
              label: activePortal === "Student" ? "Cohort Moderation View" : "Marks Evaluation Entry",
              count: results.length,
            },
          ]}
          activeId={modeTab}
          onChange={setModeTab}
          layoutId="exams-mode-tabs"
        />
      </StaggerItem>

      <AnimatePresence mode="wait" initial={false}>
      {modeTab === "schedule" ? (
        <motion.div
          key="exam-schedule"
          initial={prefersReduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
          transition={MOTION_TRANSITIONS.enter}
          className="space-y-5"
        >
          {UPCOMING_EXAMS.length === 0 ? (
            <div className="bento-card p-8 bg-surface text-center space-y-2">
              <p className="font-serif text-lg text-neutral-900">No examinations scheduled</p>
              <p className="text-xs text-neutral-500">
                Upcoming assessment timetables and hall tickets will appear here once published by the Exam Cell.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {UPCOMING_EXAMS.map((ex) => (
                <div
                  key={ex.code}
                  className="bento-card p-5 bg-surface flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/subjects/${ex.code}`}
                        className="font-mono text-xs font-semibold text-brand-700 hover:underline"
                      >
                        {ex.code}
                      </Link>
                      <h3 className="text-base font-serif font-medium text-neutral-900 mt-0.5">
                        {ex.subject}
                      </h3>
                    </div>
                    <StatusDot variant="success" label="Eligible (>=75%)" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      ) : (
        <motion.div
          key="exam-evaluation"
          initial={prefersReduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
          transition={MOTION_TRANSITIONS.enter}
          className="space-y-5"
        >
          {/* Analytics Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <StatCard
              variant="compact"
              label="Class Pass Rate"
              value={<CountUpNumber value={passPercent} suffix="%" />}
              trend={{ label: "0 academic failures", tone: "success" }}
            />
            <StatCard
              variant="compact"
              label="Average Score"
              value={
                <>
                  <CountUpNumber value={Number(avgScore)} decimals={1} /> / 100
                </>
              }
              trend={{ label: "Grade A median", tone: "neutral" }}
            />
            <StatCard
              variant="compact"
              label="Highest Score"
              value={topResult ? `${topResult.total} / 100` : "-"}
              trend={{
                label: topResult ? `${topResult.student.name} (${topResult.student.usn})` : "No scores recorded",
                tone: "brand",
              }}
            />
            <StatCard
              variant="compact"
              label="Moderation Status"
              value="Verified"
              trend={{ label: "Tab-through autosave ready", tone: "success" }}
            />
          </div>

          {/* Exam Tabs & Course Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <Tabs
              items={[
                { id: "CIE-1", label: "CIE-1" },
                { id: "CIE-2", label: "CIE-2" },
                { id: "LAB", label: "Lab Practical" },
                { id: "SEE", label: "SEE Final" },
              ]}
              activeId={activeExamTab}
              onChange={setActiveExamTab}
              layoutId="exam-type-tabs"
            />

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-neutral-600 shrink-0">Course:</span>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="h-9 px-3 text-xs font-medium bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.code}>
                    {s.code}: {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Marks Entry Ledger */}
          <div className="rounded-[14px] bg-surface shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 z-10 bg-surface-subtle border-b border-border-subtle text-neutral-500 font-semibold uppercase tracking-[0.06em] text-[11px]">
                  <tr>
                    <th className="py-2.5 px-4">Student</th>
                    <th className="py-2.5 px-4">USN</th>
                    <th className="py-2.5 px-4 text-center">CIE (Max 50)</th>
                    <th className="py-2.5 px-4 text-center">SEE (Max 50)</th>
                    <th className="py-2.5 px-4 text-right">Total</th>
                    <th className="py-2.5 px-4 text-center">Grade</th>
                    <th className="py-2.5 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {results.map((r) => (
                    <tr key={r.student.id} className="h-12 hover:bg-row-hover transition-colors">
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <Avatar src={r.student.avatar} name={r.student.name} size="xs" shape="control" />
                          <div>
                            <p className="font-medium text-neutral-900 whitespace-nowrap">
                              {r.student.name}
                            </p>
                            <p className="text-[11px] text-neutral-500">
                              Sem {r.student.semester} · Sec {r.student.section}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 font-mono font-medium text-neutral-700 whitespace-nowrap">
                        {r.student.usn}
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <input
                          type="number"
                          min={0}
                          max={50}
                          readOnly={activePortal === "Student"}
                          value={r.internal}
                          onChange={(e) =>
                            handleMarkChange(r.student.id, "internal", Number(e.target.value))
                          }
                          className={`w-16 h-8 px-2 text-xs font-mono font-semibold text-center text-neutral-900 bg-surface border rounded-[6px] outline-none transition-[border-color,box-shadow] duration-150 focus:border-brand-600 focus:shadow-[var(--focus-ring)] tabular-nums ${
                            shakeCellKey === `${r.student.id}-internal` && !prefersReduced
                              ? "border-danger motion-shake"
                              : "border-neutral-300"
                          }`}
                        />
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <input
                          type="number"
                          min={0}
                          max={50}
                          readOnly={activePortal === "Student"}
                          value={r.external}
                          onChange={(e) =>
                            handleMarkChange(r.student.id, "external", Number(e.target.value))
                          }
                          className={`w-16 h-8 px-2 text-xs font-mono font-semibold text-center text-neutral-900 bg-surface border rounded-[6px] outline-none transition-[border-color,box-shadow] duration-150 focus:border-brand-600 focus:shadow-[var(--focus-ring)] tabular-nums ${
                            shakeCellKey === `${r.student.id}-external` && !prefersReduced
                              ? "border-danger motion-shake"
                              : "border-neutral-300"
                          }`}
                        />
                      </td>
                      <td className="py-2.5 px-4 text-right tabular-nums whitespace-nowrap">
                        <span className="inline-flex items-center justify-end gap-1">
                          {savedRowIds[r.student.id] && (
                            <span
                              aria-label="Saved"
                              className="inline-flex items-center justify-center text-success animate-fade-in"
                            >
                              <Check className="w-3 h-3" strokeWidth={2.2} />
                            </span>
                          )}
                          <span className="font-mono font-semibold text-neutral-900">{r.total}</span>
                          <span className="text-[11px] text-neutral-400 font-mono">/ 100</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center h-[22px] px-2 rounded-[6px] text-[11px] font-medium border ${getGradeBadge(r.grade)}`}
                        >
                          Grade {r.grade}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        <StatusDot
                          variant={r.grade !== "F" ? "success" : "danger"}
                          label={r.grade !== "F" ? "Passed" : "Arrear"}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Printable Official Exam Hall Ticket Modal */}
      <Modal
        isOpen={hallTicketOpen}
        onClose={() => setHallTicketOpen(false)}
        title="Official Examination Admission Ticket"
        size="lg"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setHallTicketOpen(false)}>
              Close
            </Button>
            <Button variant="primary" size="sm" icon={Printer} onClick={() => window.print()}>
              Print Hall Ticket
            </Button>
          </div>
        }
      >
        <div className="border border-neutral-300 rounded-[10px] bg-white text-neutral-900 p-5 space-y-4 text-xs">
          <div className="flex items-start justify-between border-b border-neutral-300 pb-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-neutral-500">
                Navodaya Institute of Technology · Examination Cell
              </p>
              <h3 className="text-lg font-serif font-medium text-neutral-900">
                B.Tech Semester V — CIE-1 Admission Ticket
              </h3>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700">
              <CheckCircle2 className="w-3.5 h-3.5" /> Verified Clear
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-neutral-50 p-3 rounded-[8px] border border-neutral-200">
            <div>
              <p className="text-[10px] uppercase text-neutral-500">Candidate Name</p>
              <p className="font-semibold">{authUser?.name || "-"}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-neutral-500">Login ID / USN</p>
              <p className="font-mono font-semibold">{authUser?.loginId || "-"}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-neutral-500">Program / Session</p>
              <p className="font-semibold">{department.code} · {department.academicYear}</p>
            </div>
          </div>

          <table className="w-full text-left border-collapse border border-neutral-300 text-xs">
            <thead className="bg-neutral-100 text-[11px] uppercase">
              <tr>
                <th className="py-2 px-3 border border-neutral-300">Code</th>
                <th className="py-2 px-3 border border-neutral-300">Subject</th>
                <th className="py-2 px-3 border border-neutral-300">Date &amp; Slot</th>
                <th className="py-2 px-3 border border-neutral-300">Room / Seat</th>
              </tr>
            </thead>
            <tbody>
              {UPCOMING_EXAMS.map((ex) => (
                <tr key={ex.code}>
                  <td className="py-2 px-3 border border-neutral-300 font-mono font-semibold">
                    {ex.code}
                  </td>
                  <td className="py-2 px-3 border border-neutral-300">{ex.subject}</td>
                  <td className="py-2 px-3 border border-neutral-300 font-mono">
                    {formatShortDate(ex.date)} · {ex.time}
                  </td>
                  <td className="py-2 px-3 border border-neutral-300">{ex.room} ({ex.seat})</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pt-4 flex items-end justify-between text-[11px] text-neutral-500">
            <span>Controller of Examinations, NIT</span>
            <span>Candidate Signature</span>
          </div>
        </div>
      </Modal>
    </StaggerGroup>
  );
}
