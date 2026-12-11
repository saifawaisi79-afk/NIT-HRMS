"use client";

import React from "react";
import Link from "next/link";
import {
  CreditCard,
  UserPlus,
  ChevronRight,
  Users,
  UserCheck,
  IndianRupee,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getStatusVariant } from "@/lib/tokens";

export default function AdminDashboard() {
  const { department, fees, admissions, auditLogs } = useDepartment();

  const totalPaid = fees.reduce((acc, f) => acc + f.paidAmount, 0);
  const totalPending = fees.reduce((acc, f) => acc + f.pendingAmount, 0);
  const totalTarget = totalPaid + totalPending;
  const collectionPercentage = totalTarget > 0 ? ((totalPaid / totalTarget) * 100).toFixed(1) : "0.0";

  return (
    <div className="space-y-5 animate-fade-in font-sans">
      {/* Institutional Admin Header */}
      <div className="p-4 sm:p-5 bg-surface border border-neutral-200 border-t-[3px] border-t-brand-700 rounded-[10px] shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-semibold text-neutral-900 tracking-tight">
              Institutional Administration Command
            </h1>
            <Badge variant="brand" size="sm">
              College Registrar
            </Badge>
          </div>
          <p className="text-xs text-neutral-600 mt-0.5">
            Navodaya Institute of Technology • Academic Session 2026–27 (Odd Semester)
          </p>
          <p className="text-[11px] text-neutral-500 mt-0.5">
            Dean Office / Administrative Registrar Desk • Visvesvaraya Administrative Block
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/admissions">
            <Button variant="secondary" size="sm" icon={UserPlus}>
              Admissions Desk ({admissions.length})
            </Button>
          </Link>
          <Link href="/fees">
            <Button variant="primary" size="sm" icon={CreditCard}>
              Manage Fee Ledger
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              Enrolled Students
            </span>
            <Users className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            {department.totalStudents}
          </p>
          <span className="text-[11px] text-neutral-500 font-medium block mt-auto pt-1">B.Tech Semesters 1–8</span>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              Faculty Strength
            </span>
            <UserCheck className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            {department.totalFaculty}
          </p>
          <span className="text-[11px] text-neutral-500 font-medium block mt-auto pt-1">100% Ph.D / M.Tech Scale</span>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              Fee Collection Ratio
            </span>
            <IndianRupee className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            {collectionPercentage}%
          </p>
          <span className="text-[11px] text-success font-medium block mt-auto pt-1">₹{(totalPaid / 100000).toFixed(1)}L of ₹{(totalTarget / 100000).toFixed(1)}L</span>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              Payroll Ledger
            </span>
            <CreditCard className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            ₹1.24 Cr
          </p>
          <span className="text-[11px] text-success font-medium block mt-auto pt-1">August Cycle Disbursed</span>
        </div>
      </div>

      {/* Main Grid: Fee Ledger & Admissions Candidate Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Fee Collection Overview */}
        <div className="lg:col-span-7 bg-surface border border-neutral-200 rounded-[10px] shadow-card flex flex-col overflow-hidden">
          <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-neutral-900">
                Fee collection status
              </h2>
              <p className="text-[11px] text-neutral-500 mt-0.5">Semester tuition clearance &amp; pending dues</p>
            </div>
            <Link href="/fees" className="text-xs font-medium text-brand-600 hover:text-brand-700 hover:underline flex items-center gap-1">
              <span>Fee Register</span>
              <ChevronRight strokeWidth={1.5} className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-surface-subtle border-b border-neutral-200 text-neutral-500 text-[11px] font-semibold uppercase tracking-[0.06em]">
                <tr>
                  <th className="py-2.5 px-3.5">Student</th>
                  <th className="py-2.5 px-3.5">USN</th>
                  <th className="py-2.5 px-3.5 text-right">Total (₹)</th>
                  <th className="py-2.5 px-3.5 text-right">Paid (₹)</th>
                  <th className="py-2.5 px-3.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 font-normal">
                {fees.map((f) => (
                  <tr key={f.id} className="h-11 hover:bg-row-hover transition-colors">
                    <td className="py-2.5 px-3.5 font-medium text-neutral-900">{f.studentName}</td>
                    <td className="py-2.5 px-3.5 font-mono text-neutral-500 text-[11px]">{f.usn}</td>
                    <td className="py-2.5 px-3.5 text-right tabular-nums font-mono text-neutral-700">₹{f.totalFee.toLocaleString("en-IN")}</td>
                    <td className="py-2.5 px-3.5 text-right tabular-nums font-mono font-medium text-neutral-900">₹{f.paidAmount.toLocaleString("en-IN")}</td>
                    <td className="py-2.5 px-3.5 text-right">
                      <Badge
                        variant={f.status === "Paid" ? "success" : f.status === "Partial" ? "warning" : "danger"}
                        size="sm"
                      >
                        {f.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Admissions Candidate Pipeline */}
        <div className="lg:col-span-5 bg-surface border border-neutral-200 rounded-[10px] shadow-card flex flex-col overflow-hidden">
          <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-neutral-900">
                Intake merit pipeline
              </h2>
              <p className="text-[11px] text-neutral-500 mt-0.5">B.Tech 2026–27 entrance scrutiny</p>
            </div>
            <Link href="/admissions" className="text-xs font-medium text-brand-600 hover:text-brand-700 hover:underline">
              View All ({admissions.length})
            </Link>
          </div>

          <div className="divide-y divide-neutral-200 flex-1">
            {admissions.map((adm) => (
              <div key={adm.id} className="p-3.5 flex items-start justify-between gap-3 hover:bg-row-hover transition-colors">
                <div>
                  <h3 className="text-xs font-semibold text-neutral-900">{adm.fullName}</h3>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    Rank <span className="font-mono text-[11px] font-medium text-neutral-800">#{adm.rank}</span> ({adm.entranceExam}) • {adm.category}
                  </p>
                </div>
                <Badge
                  variant={getStatusVariant(adm.status)}
                  size="sm"
                >
                  {adm.status}
                </Badge>
              </div>
            ))}
          </div>

          <div className="p-3 border-t border-neutral-200 bg-surface-subtle">
            <Link href="/admissions" className="block">
              <Button variant="secondary" size="xs" className="w-full">
                Process Candidate Verification
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Row 3: Institutional Security & Audit Trail */}
      <div className="bg-surface border border-neutral-200 rounded-[10px] shadow-card overflow-hidden">
        <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-neutral-900">
              Recent system activity &amp; audit trail
            </h2>
            <p className="text-[11px] text-neutral-500 mt-0.5">Immutable record of changes, marks submissions &amp; approvals</p>
          </div>
          <Link href="/audit-logs" className="text-xs font-medium text-brand-600 hover:text-brand-700 hover:underline">
            Full Audit Log
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-surface-subtle border-b border-neutral-200 text-neutral-500 text-[11px] font-semibold uppercase tracking-[0.06em]">
              <tr>
                <th className="py-2.5 px-3.5">Timestamp</th>
                <th className="py-2.5 px-3.5">User</th>
                <th className="py-2.5 px-3.5">Role</th>
                <th className="py-2.5 px-3.5">Action Performed</th>
                <th className="py-2.5 px-3.5">Module</th>
                <th className="py-2.5 px-3.5 text-right">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 font-normal">
              {auditLogs.slice(0, 5).map((log) => (
                <tr key={log.id} className="h-11 hover:bg-row-hover transition-colors">
                  <td className="py-2.5 px-3.5 font-mono text-[11px] text-neutral-500 whitespace-nowrap">{log.timestamp}</td>
                  <td className="py-2.5 px-3.5 font-medium text-neutral-900 whitespace-nowrap">{log.user}</td>
                  <td className="py-2.5 px-3.5 text-neutral-600 whitespace-nowrap">{log.role}</td>
                  <td className="py-2.5 px-3.5 text-neutral-800">{log.action}</td>
                  <td className="py-2.5 px-3.5 whitespace-nowrap">
                    <Badge variant="neutral" size="sm">{log.module}</Badge>
                  </td>
                  <td className="py-2.5 px-3.5 text-right font-mono text-[11px] text-neutral-400 whitespace-nowrap">{log.ipAddress}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
