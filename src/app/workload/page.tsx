"use client";

import React, { useState } from "react";
import {
  Clock,
  Users,
  CheckCircle2,
  AlertTriangle,
  Download,
  Plus,
  Minus,
  Filter,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default function WorkloadPage() {
  const { workload, updateWorkload, showToast } = useDepartment();
  const [filterStatus, setFilterStatus] = useState<string>("All");

  const filteredWorkload = workload.filter((w) => {
    if (filterStatus === "All") return true;
    return w.status === filterStatus;
  });

  const totalTeachingHours = workload.reduce((acc, w) => acc + w.weeklyHours, 0);
  const avgHours = (totalTeachingHours / workload.length).toFixed(1);

  return (
    <div className="space-y-5 animate-fade-in text-neutral-800">
      <Breadcrumbs items={[{ label: "Operations" }, { label: "Faculty Teaching Workload", href: "/workload" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="page-title">
              Faculty Teaching Workload &amp; Hours
            </h1>
            <Badge variant="brand">Academic Dean &amp; HOD</Badge>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            Weekly teaching hours, course distribution, and AICTE compliance norms (16 hrs/week for Associate &amp; Assistant Profs)
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          className="self-start sm:self-auto shrink-0"
          onClick={() => showToast("Workload Exported", "Faculty workload audit matrix downloaded.")}
          leftIcon={<Download className="w-3.5 h-3.5" />}
        >
          Export Workload Audit
        </Button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label flex items-center min-h-[30px] sm:min-h-0">Total Teaching Hours</span>
          <p className="stat-value mt-1 whitespace-nowrap">{totalTeachingHours} hrs</p>
          <span className="text-[11px] text-neutral-500 block mt-auto pt-1">Across department cadre</span>
        </div>

        <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label flex items-center min-h-[30px] sm:min-h-0">Avg Faculty Load</span>
          <p className="stat-value text-success mt-1 whitespace-nowrap">{avgHours} hrs</p>
          <span className="text-[11px] text-success font-medium block mt-auto pt-1">Within AICTE 16h Guideline</span>
        </div>

        <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label flex items-center min-h-[30px] sm:min-h-0">Overloaded Faculty</span>
          <p className="stat-value text-danger mt-1 whitespace-nowrap">1</p>
          <span className="text-[11px] text-danger font-medium block mt-auto pt-1">Prof. Amit Deshmukh (20h)</span>
        </div>

        <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label flex items-center min-h-[30px] sm:min-h-0">Balanced Load Ratio</span>
          <p className="stat-value text-brand-700 mt-1 whitespace-nowrap">80%</p>
          <span className="text-[11px] text-neutral-500 block mt-auto pt-1">Optimal distribution</span>
        </div>
      </div>

      {/* Workload Table */}
      <div className="bg-surface rounded-[10px] border border-neutral-200 overflow-hidden">
        <div className="p-4 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-neutral-900">Faculty Allocation Ledger</h2>
            <p className="text-[11px] text-neutral-500">Weekly instructional hours per course assignment</p>
          </div>

          <div className="flex items-center gap-1 bg-neutral-100 p-0.5 rounded-[6px] border border-neutral-200 text-xs overflow-x-auto">
            {["All", "Balanced", "Overloaded", "Underloaded"].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-2.5 py-1 font-medium rounded-[5px] transition-colors whitespace-nowrap ${
                  filterStatus === st
                    ? "bg-surface text-brand-700 font-semibold border border-neutral-200"
                    : "text-neutral-600 hover:text-neutral-900"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="sticky top-0 z-10 bg-surface-subtle border-b border-neutral-200 text-neutral-500 uppercase tracking-[0.06em] text-[11px] font-semibold">
              <tr>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Faculty Member</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Emp ID</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Designation</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Assigned Subjects</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Sections</th>
                <th className="py-2.5 px-3.5 text-center whitespace-nowrap">Weekly Hours</th>
                <th className="py-2.5 px-3.5 text-center whitespace-nowrap">Status</th>
                <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Adjust Hours</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filteredWorkload.map((w) => (
                <tr key={w.id} className="h-11 hover:bg-row-hover transition-colors">
                  <td className="py-2.5 px-3.5 font-medium text-neutral-900 whitespace-nowrap">{w.facultyName}</td>
                  <td className="py-2.5 px-3.5 font-mono text-neutral-600 whitespace-nowrap">{w.empId}</td>
                  <td className="py-2.5 px-3.5 text-neutral-600 whitespace-nowrap">{w.designation}</td>
                  <td className="py-2.5 px-3.5 text-neutral-700 min-w-[200px]">{w.subjects.join(", ")}</td>
                  <td className="py-2.5 px-3.5 text-neutral-600 whitespace-nowrap">{w.sections.join(", ")}</td>
                  <td className="py-2.5 px-3.5 text-center font-mono font-semibold text-neutral-900 tabular-nums whitespace-nowrap">
                    {w.weeklyHours} hrs
                  </td>
                  <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                    <Badge
                      variant={
                        w.status === "Overloaded"
                          ? "danger"
                          : w.status === "Underloaded"
                          ? "warning"
                          : "success"
                      }
                      dot
                    >
                      {w.status}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => updateWorkload(w.id, -1)}
                        className="w-7 h-7 rounded-[6px] border border-neutral-300 bg-surface hover:bg-neutral-100 flex items-center justify-center text-neutral-700 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                        title="Decrease hours"
                        aria-label={`Decrease workload hours for ${w.facultyName}`}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => updateWorkload(w.id, 1)}
                        className="w-7 h-7 rounded-[6px] bg-brand-600 hover:bg-brand-700 border border-brand-700 text-white flex items-center justify-center font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                        title="Increase hours"
                        aria-label={`Increase workload hours for ${w.facultyName}`}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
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
