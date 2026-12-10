"use client";

import React, { useState } from "react";
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle,
  TrendingUp,
  Search,
  Download,
  FileCheck,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getGradeBadge } from "@/lib/utils";

export default function ExamsPage() {
  const { studentList, subjects, showToast } = useDepartment();

  const [activeExamTab, setActiveExamTab] = useState("CIE-1");
  const [selectedSubject, setSelectedSubject] = useState("CS501");

  // Initial marks state
  const [marksData, setMarksData] = useState<Record<string, { internal: number; external: number }>>(() => {
    const initial: Record<string, { internal: number; external: number }> = {};
    studentList.forEach((s, idx) => {
      const base = Math.min(48, Math.max(22, Math.round(s.cgpa * 4.9)));
      initial[s.id] = {
        internal: base,
        external: Math.min(50, base + (idx % 3 === 0 ? 2 : -2)),
      };
    });
    return initial;
  });

  const handleMarkChange = (studentId: string, type: "internal" | "external", value: number) => {
    const clamped = Math.min(50, Math.max(0, value));
    setMarksData((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [type]: clamped,
      },
    }));
  };

  const calculateGrade = (total: number) => {
    if (total >= 90) return { grade: "O", points: 10, desc: "Outstanding" };
    if (total >= 80) return { grade: "A+", points: 9, desc: "Excellent" };
    if (total >= 70) return { grade: "A", points: 8, desc: "Very Good" };
    if (total >= 60) return { grade: "B+", points: 7, desc: "Good" };
    if (total >= 50) return { grade: "B", points: 6, desc: "Above Avg" };
    if (total >= 40) return { grade: "C", points: 5, desc: "Pass" };
    return { grade: "F", points: 0, desc: "Fail" };
  };

  const classStudents = studentList.filter((s) => s.semester === 5 && s.section === "A");

  const results = classStudents.map((s) => {
    const m = marksData[s.id] || { internal: 40, external: 40 };
    const total = m.internal + m.external;
    const gradeInfo = calculateGrade(total);
    return {
      student: s,
      internal: m.internal,
      external: m.external,
      total,
      percentage: total,
      ...gradeInfo,
    };
  });

  const passCount = results.filter((r) => r.grade !== "F").length;
  const passPercent = results.length > 0 ? Math.round((passCount / results.length) * 100) : 100;
  const avgScore =
    results.length > 0
      ? (results.reduce((acc, r) => acc + r.total, 0) / results.length).toFixed(1)
      : "0";

  const handleSaveMarks = () => {
    showToast("Marks Published", `Updated marks evaluation for ${selectedSubject} (${activeExamTab}).`);
  };

  return (
    <div className="space-y-5 animate-fade-in text-slate-800">
      <Breadcrumbs items={[{ label: "Academics" }, { label: "Examinations & Marks", href: "/exams" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Examinations &amp; Grade Ledger
            </h1>
            <Badge variant="brand">Evaluation Cell</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Continuous Internal Evaluation (CIE), lab practical assessments, and semester grading ledger
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={handleSaveMarks}
          leftIcon={<FileCheck className="w-3.5 h-3.5" />}
        >
          Publish Evaluated Marks
        </Button>
      </div>

      {/* Analytics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Class Pass Rate</span>
          <p className="text-xl font-bold text-emerald-700 mt-0.5 tabular-nums">{passPercent}%</p>
          <span className="text-[10px] text-slate-500">0 academic failures</span>
        </div>
        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Average Score</span>
          <p className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">{avgScore} / 100</p>
          <span className="text-[10px] text-slate-500">Grade A Average</span>
        </div>
        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Highest Score</span>
          <p className="text-xl font-bold text-brand mt-0.5 tabular-nums">98 / 100</p>
          <span className="text-[10px] text-slate-500">Ananya Patel (1NT23CS002)</span>
        </div>
        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Moderation Status</span>
          <p className="text-xl font-bold text-emerald-700 mt-0.5">Verified</p>
          <span className="text-[10px] text-slate-500">Faculty moderation complete</span>
        </div>
      </div>

      {/* Exam Tabs & Course Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg bg-white border border-slate-200">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: "CIE-1", label: "CIE-1 (Internal 1)" },
            { id: "CIE-2", label: "CIE-2 (Internal 2)" },
            { id: "LAB", label: "Lab Practical Exam" },
            { id: "SEE", label: "Semester End Exam (SEE)" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveExamTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition whitespace-nowrap ${
                activeExamTab === tab.id
                  ? "bg-brand-50 text-brand-700 font-medium border border-brand-200"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-600">Course:</span>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-2.5 py-1 text-xs font-medium bg-slate-50 border border-slate-200 rounded-md outline-none focus:border-slate-500"
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.code}>
                {s.code}: {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Marks Table */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Student</th>
                <th className="py-2.5 px-3">USN</th>
                <th className="py-2.5 px-3 text-center">Internal Marks (Max 50)</th>
                <th className="py-2.5 px-3 text-center">External Marks (Max 50)</th>
                <th className="py-2.5 px-3 text-right">Aggregate Total</th>
                <th className="py-2.5 px-3 text-center">Grade</th>
                <th className="py-2.5 px-3 text-right">Result Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {results.map((r) => (
                <tr key={r.student.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={r.student.avatar}
                        alt={r.student.name}
                        className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-200"
                      />
                      <div>
                        <p className="font-semibold text-slate-900">{r.student.name}</p>
                        <p className="text-[10px] text-slate-500">
                          Sem {r.student.semester} • Sec {r.student.section}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-2.5 px-3 font-mono font-medium text-slate-800">{r.student.usn}</td>

                  {/* Editable Internal Marks */}
                  <td className="py-2.5 px-3 text-center">
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={r.internal}
                      onChange={(e) => handleMarkChange(r.student.id, "internal", Number(e.target.value))}
                      className="w-16 px-2 py-1 text-xs font-semibold text-center text-slate-800 bg-slate-50 border border-slate-200 rounded outline-none focus:border-slate-500 tabular-nums"
                    />
                  </td>

                  {/* Editable External Marks */}
                  <td className="py-2.5 px-3 text-center">
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={r.external}
                      onChange={(e) => handleMarkChange(r.student.id, "external", Number(e.target.value))}
                      className="w-16 px-2 py-1 text-xs font-semibold text-center text-slate-800 bg-slate-50 border border-slate-200 rounded outline-none focus:border-slate-500 tabular-nums"
                    />
                  </td>

                  {/* Aggregate Total */}
                  <td className="py-2.5 px-3 text-right tabular-nums">
                    <span className="font-bold text-slate-900">{r.total}</span>
                    <span className="text-[10px] text-slate-400 ml-1">/ 100</span>
                  </td>

                  {/* Grade Pill */}
                  <td className="py-2.5 px-3 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${getGradeBadge(r.grade)}`}>
                      Grade {r.grade}
                    </span>
                  </td>

                  {/* Pass/Fail */}
                  <td className="py-2.5 px-3 text-right">
                    <Badge variant={r.grade !== "F" ? "success" : "danger"} dot>
                      {r.grade !== "F" ? "Passed" : "Arrear"}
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
