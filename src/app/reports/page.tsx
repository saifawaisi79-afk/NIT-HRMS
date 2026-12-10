"use client";

import React, { useState } from "react";
import {
  BarChart3,
  Download,
  Printer,
  FileSpreadsheet,
  Filter,
  Calendar,
  CheckCircle,
  FileText,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default function ReportsPage() {
  const { studentList, facultyList, showToast } = useDepartment();

  const [selectedReport, setSelectedReport] = useState("attendance");
  const [selectedSem, setSelectedSem] = useState("5");

  const reports = [
    { id: "attendance", name: "Student Attendance Register", desc: "Detailed percentage, shortage warning list & daily records" },
    { id: "workload", name: "Faculty Workload & Punctuality", desc: "Teaching hours per week, subjects assigned, and attendance rate" },
    { id: "results", name: "Continuous Evaluation Marks (CIE)", desc: "Internal marks distribution, SGPA projection & backlogs audit" },
    { id: "placements", name: "Campus Placement Milestone", desc: "Company offers, package distribution & unplaced students" },
  ];

  const handleExport = (type: string) => {
    showToast("Report Generated", `Exported ${selectedReport.toUpperCase()} report as ${type}.`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-5 animate-fade-in text-neutral-800">
      <Breadcrumbs items={[{ label: "Administration" }, { label: "Academic & Compliance Reports", href: "/reports" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="page-title text-neutral-900">
              Academic &amp; HRMS Reports
            </h1>
            <Badge variant="brand">NBA &amp; NAAC Accreditation Audit</Badge>
          </div>
          <p className="text-xs text-neutral-500 mt-1">
            Audit-ready registers for AICTE, NBA Accreditation, Department Advisory Board, and Dean Office
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleExport("CSV")}
            leftIcon={<Download className="w-3.5 h-3.5" />}
          >
            Export CSV
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handlePrint}
            leftIcon={<Printer className="w-3.5 h-3.5" />}
          >
            Print Report
          </Button>
        </div>
      </div>

      {/* Select Report Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {reports.map((rep) => (
          <div
            key={rep.id}
            onClick={() => setSelectedReport(rep.id)}
            className={`p-3.5 rounded-[10px] border transition-colors cursor-pointer ${
              selectedReport === rep.id
                ? "bg-brand-50/60 border-brand-600"
                : "bg-surface border-neutral-200 hover:border-neutral-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <FileSpreadsheet className={`w-4 h-4 ${selectedReport === rep.id ? "text-brand-700" : "text-neutral-400"}`} strokeWidth={1.5} />
              {selectedReport === rep.id && (
                <span className="w-2 h-2 rounded-full bg-brand-600" />
              )}
            </div>
            <h3 className="font-semibold text-xs text-neutral-900 mt-2">{rep.name}</h3>
            <p className="text-[11px] text-neutral-500 mt-0.5 leading-relaxed">{rep.desc}</p>
          </div>
        ))}
      </div>

      {/* Filter Row */}
      <div className="p-3 rounded-[10px] bg-surface border border-neutral-200 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-medium text-neutral-600">Report Scope:</span>
          <select
            value={selectedSem}
            onChange={(e) => setSelectedSem(e.target.value)}
            className="px-2.5 py-1.5 font-medium bg-surface-subtle border border-neutral-200 rounded-[6px] text-xs text-neutral-800 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="All">All Semesters</option>
            <option value="3">3rd Semester B.Tech</option>
            <option value="5">5th Semester B.Tech</option>
            <option value="7">7th Semester B.Tech</option>
          </select>
        </div>

        <div className="text-neutral-500 text-[11px] tabular-nums">
          Academic Year: <strong className="text-neutral-800">2026-27</strong> • Department of CSE • Generated on {new Date().toLocaleDateString()}
        </div>
      </div>

      {/* Report Preview Table */}
      <div className="bg-surface rounded-[10px] border border-neutral-200 overflow-hidden p-5 print:p-0 print:border-none">
        {/* Printable Header */}
        <div className="text-center pb-4 border-b border-neutral-200">
          <h2 className="text-base font-semibold text-neutral-900 uppercase tracking-wide">
            National Institute of Technology (NIT)
          </h2>
          <p className="text-xs text-neutral-600">Department of Computer Science &amp; Engineering</p>
          <p className="text-xs text-brand-700 font-semibold mt-1 uppercase tracking-[0.04em]">
            {reports.find((r) => r.id === selectedReport)?.name}
          </p>
        </div>

        {/* Dynamic Table Body depending on report type */}
        <div className="mt-4 overflow-x-auto">
          {selectedReport === "attendance" && (
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-subtle border-b border-neutral-200 text-neutral-500 font-semibold uppercase tracking-[0.06em] text-[11px]">
                <tr>
                  <th className="py-2.5 px-3">USN</th>
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3">Semester</th>
                  <th className="py-2.5 px-3">Section</th>
                  <th className="py-2.5 px-3 text-right">Classes Held</th>
                  <th className="py-2.5 px-3 text-right">Attended</th>
                  <th className="py-2.5 px-3 text-right">Percentage</th>
                  <th className="py-2.5 px-3 text-right">Compliance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {studentList.map((s) => (
                  <tr key={s.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-2.5 px-3 font-mono font-medium text-neutral-700">{s.usn}</td>
                    <td className="py-2.5 px-3 font-medium text-neutral-900">{s.name}</td>
                    <td className="py-2.5 px-3 text-neutral-600 tabular-nums">Sem {s.semester}</td>
                    <td className="py-2.5 px-3 text-neutral-600">Sec {s.section}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-neutral-700">120</td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-neutral-700">{Math.round((120 * s.attendanceRate) / 100)}</td>
                    <td className="py-2.5 px-3 text-right font-medium text-neutral-900 tabular-nums">{s.attendanceRate}%</td>
                    <td className="py-2.5 px-3 text-right">
                      <Badge variant={s.attendanceRate >= 75 ? "success" : "danger"} dot>
                        {s.attendanceRate >= 75 ? "Eligible" : "Shortage Warning"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedReport === "workload" && (
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-subtle border-b border-neutral-200 text-neutral-500 font-semibold uppercase tracking-[0.06em] text-[11px]">
                <tr>
                  <th className="py-2.5 px-3">Emp ID</th>
                  <th className="py-2.5 px-3">Faculty Name</th>
                  <th className="py-2.5 px-3">Designation</th>
                  <th className="py-2.5 px-3">Courses Assigned</th>
                  <th className="py-2.5 px-3 text-right">Weekly Hours</th>
                  <th className="py-2.5 px-3 text-right">Attendance Rate</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {facultyList.map((f) => (
                  <tr key={f.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-2.5 px-3 font-mono text-neutral-700">{f.empId}</td>
                    <td className="py-2.5 px-3 font-medium text-neutral-900">{f.name}</td>
                    <td className="py-2.5 px-3 text-neutral-600">{f.designation}</td>
                    <td className="py-2.5 px-3 text-neutral-700">{f.subjects.join(", ") || "Department Core"}</td>
                    <td className="py-2.5 px-3 text-right font-medium text-neutral-900 tabular-nums">16 hrs/wk</td>
                    <td className="py-2.5 px-3 text-right font-semibold text-success tabular-nums">{f.attendanceRate}%</td>
                    <td className="py-2.5 px-3 text-right">
                      <Badge variant="success">{f.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {(selectedReport === "results" || selectedReport === "placements") && (
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-subtle border-b border-neutral-200 text-neutral-500 font-semibold uppercase tracking-[0.06em] text-[11px]">
                <tr>
                  <th className="py-2.5 px-3">USN</th>
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3 text-right">CGPA</th>
                  <th className="py-2.5 px-3">Placement Company</th>
                  <th className="py-2.5 px-3 text-right">Package (CTC)</th>
                  <th className="py-2.5 px-3 text-right">Result Standing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {studentList.map((s) => (
                  <tr key={s.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-2.5 px-3 font-mono font-medium text-neutral-700">{s.usn}</td>
                    <td className="py-2.5 px-3 font-medium text-neutral-900">{s.name}</td>
                    <td className="py-2.5 px-3 text-right font-medium text-neutral-900 tabular-nums">{s.cgpa.toFixed(2)}</td>
                    <td className="py-2.5 px-3 font-medium text-neutral-800">{s.placedCompany || "Eligible"}</td>
                    <td className="py-2.5 px-3 text-right font-medium text-neutral-900 tabular-nums">
                      {s.placedPackage ? `₹${s.placedPackage} LPA` : "-"}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <Badge variant="success">First Class Distinction</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
