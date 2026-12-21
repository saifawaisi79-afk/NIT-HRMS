"use client";

import React, { useState } from "react";
import { Download, Printer, FileSpreadsheet } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";

export default function ReportsPage() {
  const { studentList, facultyList, showToast } = useDepartment();
  const [selectedReport, setSelectedReport] = useState("attendance");
  const [selectedSem, setSelectedSem] = useState("5");

  const reports = [
    {
      id: "attendance",
      name: "Student Attendance Register",
      desc: "Detailed percentage, shortage warning list & daily records",
    },
    {
      id: "workload",
      name: "Faculty Workload & Punctuality",
      desc: "Teaching hours per week, subjects assigned & attendance rate",
    },
    {
      id: "results",
      name: "Continuous Evaluation Marks (CIE)",
      desc: "Internal marks distribution, SGPA projection & backlogs audit",
    },
    {
      id: "placements",
      name: "Campus Placement Milestone",
      desc: "Company offers, package distribution & placement readiness",
    },
  ];

  const handleExport = (type: string) => {
    showToast("Report Generated", `Exported ${selectedReport.toUpperCase()} report as ${type}.`);
  };

  return (
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Administration" }, { label: "Academic & Compliance Reports" }]}
          title="Academic & HRMS Reports"
          subtitle="Audit-ready registers for AICTE, NBA Accreditation, Department Advisory Board, and Dean Office."
          meta={<Badge variant="brand">NBA &amp; NAAC Accreditation Audit</Badge>}
          actions={
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleExport("CSV")}
                icon={Download}
              >
                Export CSV
              </Button>
              <Button variant="primary" size="sm" onClick={() => window.print()} icon={Printer}>
                Print Report
              </Button>
            </div>
          }
        />
      </StaggerItem>

      <StaggerItem>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {reports.map((rep) => {
            const active = selectedReport === rep.id;
            return (
              <button
                key={rep.id}
                type="button"
                onClick={() => setSelectedReport(rep.id)}
                className={`text-left p-4 rounded-[12px] border transition-all duration-150 active:scale-[0.98] hover:-translate-y-0.5 ${
                  active
                    ? "bg-brand-50/80 border-brand-600 shadow-card"
                    : "bg-surface border-border-subtle hover:border-neutral-300 hover:shadow-card"
                }`}
              >
                <div className="flex items-center justify-between">
                  <FileSpreadsheet
                    className={`w-4 h-4 ${active ? "text-brand-700" : "text-neutral-400"}`}
                    strokeWidth={1.6}
                  />
                  {active && <StatusDot variant="brand" label="Active" />}
                </div>
                <h3 className="font-semibold text-xs text-neutral-900 mt-2.5">{rep.name}</h3>
                <p className="text-[11px] text-neutral-500 mt-0.5 leading-relaxed">{rep.desc}</p>
              </button>
            );
          })}
        </div>
      </StaggerItem>

      <StaggerItem>
        <div className="bento-card p-3.5 bg-surface flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-medium text-neutral-600">Report Scope:</span>
            <select
              value={selectedSem}
              onChange={(e) => setSelectedSem(e.target.value)}
              className="h-8 px-2.5 font-medium bg-surface-subtle border border-border-subtle rounded-[6px] text-xs text-neutral-800 outline-none focus:border-brand-600"
            >
              <option value="All">All Semesters</option>
              <option value="3">3rd Semester B.Tech</option>
              <option value="5">5th Semester B.Tech</option>
              <option value="7">7th Semester B.Tech</option>
            </select>
          </div>

          <div className="text-neutral-500 text-[11px] tabular-nums">
            Academic Year: <strong className="text-neutral-800">2026–27</strong> · Department of CSE
          </div>
        </div>
      </StaggerItem>

      <StaggerItem>
        <div className="rounded-[14px] bg-surface shadow-card overflow-hidden p-5 sm:p-6 print:p-0 print:shadow-none">
          <div className="text-center pb-4 border-b border-border-subtle">
            <h2 className="text-lg font-serif font-medium text-neutral-900 uppercase tracking-wide">
              Navodaya Institute of Technology
            </h2>
            <p className="text-xs text-neutral-600">Department of Computer Science &amp; Engineering</p>
            <p className="text-xs text-brand-700 font-semibold mt-1 uppercase tracking-[0.04em]">
              {reports.find((r) => r.id === selectedReport)?.name}
            </p>
          </div>

          <div className="mt-4 overflow-x-auto">
            {selectedReport === "attendance" && (
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-surface-subtle border-b border-border-subtle text-neutral-500 font-semibold uppercase tracking-[0.06em] text-[11px]">
                  <tr>
                    <th className="py-2.5 px-3">USN</th>
                    <th className="py-2.5 px-3">Student Name</th>
                    <th className="py-2.5 px-3">Semester</th>
                    <th className="py-2.5 px-3">Section</th>
                    <th className="py-2.5 px-3 text-right">Held</th>
                    <th className="py-2.5 px-3 text-right">Attended</th>
                    <th className="py-2.5 px-3 text-right">Percentage</th>
                    <th className="py-2.5 px-3 text-right">Compliance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {studentList.map((s) => (
                    <tr key={s.id} className="hover:bg-row-hover transition-colors">
                      <td className="py-2.5 px-3 font-mono font-medium text-neutral-700">{s.usn}</td>
                      <td className="py-2.5 px-3 font-medium text-neutral-900">{s.name}</td>
                      <td className="py-2.5 px-3 text-neutral-600 tabular-nums">Sem {s.semester}</td>
                      <td className="py-2.5 px-3 text-neutral-600">Sec {s.section}</td>
                      <td className="py-2.5 px-3 text-right tabular-nums text-neutral-700">120</td>
                      <td className="py-2.5 px-3 text-right tabular-nums text-neutral-700">
                        {Math.round((120 * s.attendanceRate) / 100)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-medium text-neutral-900 tabular-nums">
                        {s.attendanceRate}%
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <StatusDot
                          variant={s.attendanceRate >= 75 ? "success" : "danger"}
                          label={s.attendanceRate >= 75 ? "Eligible" : "Shortage"}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {selectedReport === "workload" && (
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-surface-subtle border-b border-border-subtle text-neutral-500 font-semibold uppercase tracking-[0.06em] text-[11px]">
                  <tr>
                    <th className="py-2.5 px-3">Emp ID</th>
                    <th className="py-2.5 px-3">Faculty Name</th>
                    <th className="py-2.5 px-3">Designation</th>
                    <th className="py-2.5 px-3">Courses Assigned</th>
                    <th className="py-2.5 px-3 text-right">Weekly Hours</th>
                    <th className="py-2.5 px-3 text-right">Presence</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {facultyList.map((f) => (
                    <tr key={f.id} className="hover:bg-row-hover transition-colors">
                      <td className="py-2.5 px-3 font-mono text-neutral-700">{f.empId}</td>
                      <td className="py-2.5 px-3 font-medium text-neutral-900">{f.name}</td>
                      <td className="py-2.5 px-3 text-neutral-600">{f.designation}</td>
                      <td className="py-2.5 px-3 text-neutral-700">
                        {f.subjects.join(", ") || "Department Core"}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-medium text-neutral-900 tabular-nums">
                        16 hrs/wk
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-success tabular-nums">
                        {f.attendanceRate}%
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <StatusDot variant="success" label={f.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {(selectedReport === "results" || selectedReport === "placements") && (
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-surface-subtle border-b border-border-subtle text-neutral-500 font-semibold uppercase tracking-[0.06em] text-[11px]">
                  <tr>
                    <th className="py-2.5 px-3">USN</th>
                    <th className="py-2.5 px-3">Student Name</th>
                    <th className="py-2.5 px-3 text-right">CGPA</th>
                    <th className="py-2.5 px-3">Placement Company</th>
                    <th className="py-2.5 px-3 text-right">Package (CTC)</th>
                    <th className="py-2.5 px-3 text-right">Standing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {studentList.map((s) => (
                    <tr key={s.id} className="hover:bg-row-hover transition-colors">
                      <td className="py-2.5 px-3 font-mono font-medium text-neutral-700">{s.usn}</td>
                      <td className="py-2.5 px-3 font-medium text-neutral-900">{s.name}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-medium text-neutral-900 tabular-nums">
                        {s.cgpa.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-neutral-800">
                        {s.placedCompany || "Eligible"}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-medium text-neutral-900 tabular-nums">
                        {s.placedPackage ? `₹${s.placedPackage} LPA` : "—"}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <StatusDot variant="success" label="Distinction" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </StaggerItem>
    </StaggerGroup>
  );
}
