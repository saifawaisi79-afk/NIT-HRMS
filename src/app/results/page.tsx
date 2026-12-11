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
    <div className="space-y-5 animate-fade-in text-neutral-800">
      <Breadcrumbs items={[{ label: "Academics" }, { label: "Results & Grade Sheets", href: "/results" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="page-title">
              Academic Results &amp; Marks Ledger
            </h1>
            <Badge variant="brand">Controller of Examinations</Badge>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            Semester grade sheets, Continuous Internal Evaluation (CIE), and Semester End Examination (SEE)
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          className="self-start sm:self-auto shrink-0"
          onClick={() => showToast("Marksheet Downloaded", "Official grade sheet PDF generated.")}
          leftIcon={<Download className="w-3.5 h-3.5" />}
        >
          Download Official Marksheet
        </Button>
      </div>

      {/* SGPA / CGPA Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label flex items-center min-h-[30px] sm:min-h-0">Semester SGPA</span>
          <p className="stat-value mt-1 whitespace-nowrap">{sgpa}</p>
          <span className="text-[11px] text-success font-medium block mt-auto pt-1">First Class with Distinction</span>
        </div>

        <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label flex items-center min-h-[30px] sm:min-h-0">Cumulative CGPA</span>
          <p className="stat-value mt-1 whitespace-nowrap">8.92</p>
          <span className="text-[11px] text-neutral-500 block mt-auto pt-1">Semesters 1 through 4</span>
        </div>

        <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label flex items-center min-h-[30px] sm:min-h-0">Credits Earned</span>
          <p className="stat-value mt-1 whitespace-nowrap">{totalCredits}</p>
          <span className="text-[11px] text-neutral-500 block mt-auto pt-1">100% Cleared</span>
        </div>

        <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label flex items-center min-h-[30px] sm:min-h-0">Active Backlogs</span>
          <p className="stat-value text-success mt-1 whitespace-nowrap">0</p>
          <span className="text-[11px] text-success font-medium block mt-auto pt-1">All Courses Cleared</span>
        </div>
      </div>

      {/* Results Table Container */}
      <div className="bg-surface rounded-[10px] border border-neutral-200 overflow-hidden">
        <div className="p-4 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-neutral-900">
              Semester {selectedSemester} Course Grade Ledger
            </h2>
            <p className="text-[11px] text-neutral-500 mt-0.5">
              Continuous Internal Evaluation (50) + Semester End Exam (50)
            </p>
          </div>

          <div className="flex items-center gap-1 bg-neutral-100 p-0.5 rounded-[6px] border border-neutral-200 text-xs self-start sm:self-auto">
            {[1, 2, 3, 4].map((sem) => (
              <button
                key={sem}
                onClick={() => setSelectedSemester(sem)}
                className={`px-2.5 py-1 font-medium rounded-[5px] transition-colors whitespace-nowrap ${
                  selectedSemester === sem
                    ? "bg-surface text-brand-700 font-semibold border border-neutral-200"
                    : "text-neutral-600 hover:text-neutral-900"
                }`}
              >
                Sem {sem}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="sticky top-0 z-10 bg-surface-subtle border-b border-neutral-200 text-neutral-500 uppercase tracking-[0.06em] text-[11px] font-semibold">
              <tr>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Course Code</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Course Title</th>
                <th className="py-2.5 px-3.5 text-center whitespace-nowrap">Credits</th>
                <th className="py-2.5 px-3.5 text-center whitespace-nowrap">CIE (50)</th>
                <th className="py-2.5 px-3.5 text-center whitespace-nowrap">SEE (50)</th>
                <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Total (100)</th>
                <th className="py-2.5 px-3.5 text-center whitespace-nowrap">Grade</th>
                <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Grade Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {displayResults.map((res) => (
                <tr key={res.id} className="h-11 hover:bg-row-hover transition-colors">
                  <td className="py-2.5 px-3.5 font-mono font-medium text-neutral-700 whitespace-nowrap">{res.subjectCode}</td>
                  <td className="py-2.5 px-3.5 font-medium text-neutral-900">{res.subjectName}</td>
                  <td className="py-2.5 px-3.5 text-center font-mono text-neutral-700 tabular-nums">{res.credits}</td>
                  <td className="py-2.5 px-3.5 text-center font-mono text-neutral-700 tabular-nums">{res.cieMarks}</td>
                  <td className="py-2.5 px-3.5 text-center font-mono text-neutral-700 tabular-nums">{res.seeMarks}</td>
                  <td className="py-2.5 px-3.5 text-right font-mono font-semibold text-neutral-900 tabular-nums">
                    {res.totalMarks}
                  </td>
                  <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                    <Badge variant={res.grade === "S" ? "success" : "brand"}>
                      Grade {res.grade}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-3.5 text-right font-mono font-medium text-neutral-900 tabular-nums whitespace-nowrap">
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
