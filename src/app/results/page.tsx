"use client";

import React, { useState } from "react";
import {
  Award,
  Download,
  CheckCircle2,
  TrendingUp,
  FileText,
  Calendar,
  Layers,
  Search,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default function ResultsPage() {
  const { results, showToast } = useDepartment();
  const [selectedSemester, setSelectedSemester] = useState<number>(4);

  // Filter results by selected semester
  const filteredResults = results.filter((r) => r.semester === selectedSemester || !r.semester);
  const displayResults = filteredResults.length > 0 ? filteredResults : results;

  const totalCredits = displayResults.reduce((acc, r) => acc + r.credits, 0);
  const totalGradePoints = displayResults.reduce((acc, r) => acc + r.gradePoints * r.credits, 0);
  const sgpa = totalCredits > 0 ? (totalGradePoints / totalCredits).toFixed(2) : "0.00";

  return (
    <div className="space-y-5 animate-fade-in text-slate-800">
      <Breadcrumbs items={[{ label: "Academics" }, { label: "Results & Grade Sheets", href: "/results" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Academic Results &amp; Marks Ledger
            </h1>
            <Badge variant="brand">Controller of Examinations</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Semester grade sheets, Continuous Internal Evaluation (CIE), and Semester End Examination (SEE)
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => showToast("Marksheet Downloaded", "Official grade sheet PDF generated.")}
          leftIcon={<Download className="w-3.5 h-3.5" />}
        >
          Download Official Marksheet
        </Button>
      </div>

      {/* SGPA / CGPA Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Semester SGPA</span>
          <p className="text-2xl font-bold text-slate-900 mt-0.5 tabular-nums">{sgpa}</p>
          <span className="text-[10px] text-emerald-600 font-medium">First Class with Distinction</span>
        </div>

        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Cumulative CGPA</span>
          <p className="text-2xl font-bold text-slate-900 mt-0.5 tabular-nums">8.92</p>
          <span className="text-[10px] text-slate-500">Semesters 1 through 4</span>
        </div>

        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Credits Earned</span>
          <p className="text-2xl font-bold text-slate-900 mt-0.5 tabular-nums">{totalCredits}</p>
          <span className="text-[10px] text-slate-500">100% Cleared</span>
        </div>

        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Active Backlogs</span>
          <p className="text-2xl font-bold text-emerald-700 mt-0.5 tabular-nums">0</p>
          <span className="text-[10px] text-emerald-600 font-medium">All Courses Cleared</span>
        </div>
      </div>

      {/* Results Table Container */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Semester {selectedSemester} Course Grade Ledger
            </h2>
            <p className="text-[11px] text-slate-500">
              Continuous Internal Evaluation (50) + Semester End Exam (50)
            </p>
          </div>

          <div className="flex items-center gap-1 text-xs">
            {[1, 2, 3, 4].map((sem) => (
              <button
                key={sem}
                onClick={() => setSelectedSemester(sem)}
                className={`px-2.5 py-1 font-medium rounded-md transition ${
                  selectedSemester === sem
                    ? "bg-brand-50 text-brand-700 font-medium border border-brand-200"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Sem {sem}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px] font-semibold">
                <th className="py-2.5 px-3">Course Code</th>
                <th className="py-2.5 px-3">Course Title</th>
                <th className="py-2.5 px-3 text-center">Credits</th>
                <th className="py-2.5 px-3 text-center">CIE (50)</th>
                <th className="py-2.5 px-3 text-center">SEE (50)</th>
                <th className="py-2.5 px-3 text-right">Total (100)</th>
                <th className="py-2.5 px-3 text-center">Grade</th>
                <th className="py-2.5 px-3 text-right">Grade Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayResults.map((res) => (
                <tr key={res.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-3 font-mono font-medium text-slate-800">{res.subjectCode}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{res.subjectName}</td>
                  <td className="py-2.5 px-3 text-center text-slate-700 tabular-nums">{res.credits}</td>
                  <td className="py-2.5 px-3 text-center text-slate-700 tabular-nums">{res.cieMarks}</td>
                  <td className="py-2.5 px-3 text-center text-slate-700 tabular-nums">{res.seeMarks}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-slate-900 tabular-nums">
                    {res.totalMarks}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <Badge variant={res.grade === "S" ? "success" : "brand"}>
                      Grade {res.grade}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-3 text-right font-medium text-slate-900 tabular-nums">
                    {res.gradePoints} / 10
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
