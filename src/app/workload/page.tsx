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
    <div className="space-y-5 animate-fade-in text-slate-800">
      <Breadcrumbs items={[{ label: "Operations" }, { label: "Faculty Teaching Workload", href: "/workload" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Faculty Teaching Workload &amp; Hours
            </h1>
            <Badge variant="brand">Academic Dean &amp; HOD</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Weekly teaching hours, course distribution, and AICTE compliance norms (16 hrs/week for Associate &amp; Assistant Profs)
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => showToast("Workload Exported", "Faculty workload audit matrix downloaded.")}
          leftIcon={<Download className="w-3.5 h-3.5" />}
        >
          Export Workload Audit
        </Button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Total Teaching Hours</span>
          <p className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">{totalTeachingHours} hrs</p>
          <span className="text-[10px] text-slate-500">Across department cadre</span>
        </div>

        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Avg Faculty Load</span>
          <p className="text-xl font-bold text-emerald-700 mt-0.5 tabular-nums">{avgHours} hrs</p>
          <span className="text-[10px] text-emerald-600 font-medium">Within AICTE 16h Guideline</span>
        </div>

        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Overloaded Faculty</span>
          <p className="text-xl font-bold text-rose-700 mt-0.5 tabular-nums">1</p>
          <span className="text-[10px] text-rose-600 font-medium">Prof. Amit Deshmukh (20h)</span>
        </div>

        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Balanced Load Ratio</span>
          <p className="text-xl font-bold text-brand mt-0.5 tabular-nums">80%</p>
          <span className="text-[10px] text-slate-500">Optimal distribution</span>
        </div>
      </div>

      {/* Workload Table */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Faculty Allocation Ledger</h2>
            <p className="text-[11px] text-slate-500">Weekly instructional hours per course assignment</p>
          </div>

          <div className="flex items-center gap-1 text-xs">
            {["All", "Balanced", "Overloaded", "Underloaded"].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-2.5 py-1 font-medium rounded-md transition ${
                  filterStatus === st
                    ? "bg-brand-50 text-brand-700 font-medium border border-brand-200"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px] font-semibold">
                <th className="py-2.5 px-3">Faculty Member</th>
                <th className="py-2.5 px-3">Emp ID</th>
                <th className="py-2.5 px-3">Designation</th>
                <th className="py-2.5 px-3">Assigned Subjects</th>
                <th className="py-2.5 px-3">Sections</th>
                <th className="py-2.5 px-3 text-center">Weekly Hours</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-right">Adjust Hours</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredWorkload.map((w) => (
                <tr key={w.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{w.facultyName}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-700">{w.empId}</td>
                  <td className="py-2.5 px-3 text-slate-600">{w.designation}</td>
                  <td className="py-2.5 px-3 text-slate-700">{w.subjects.join(", ")}</td>
                  <td className="py-2.5 px-3 text-slate-600">{w.sections.join(", ")}</td>
                  <td className="py-2.5 px-3 text-center font-bold text-slate-900 tabular-nums">
                    {w.weeklyHours} hrs
                  </td>
                  <td className="py-2.5 px-3 text-center">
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
                  <td className="py-2.5 px-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => updateWorkload(w.id, -1)}
                        className="w-6 h-6 rounded border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-700 font-bold transition"
                        title="Decrease hours"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => updateWorkload(w.id, 1)}
                        className="w-6 h-6 rounded bg-brand-600 hover:bg-brand-700 text-white flex items-center justify-center font-bold transition"
                        title="Increase hours"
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
