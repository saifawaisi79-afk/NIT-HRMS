"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  CreditCard,
  UserPlus,
  ChevronRight,
  Users,
  UserCheck,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StatusDot } from "@/components/ui/StatusDot";
import { StatCard } from "@/components/ui/StatCard";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { StaggerGroup, StaggerItem, CountUpNumber } from "@/components/ui/Motion";
import { formatINR } from "@/lib/tokens";
import { FeeRecord } from "@/lib/data/cse-demo-data";

export default function AdminDashboard() {
  const { department, fees, admissions, auditLogs } = useDepartment();
  type AuditRow = (typeof auditLogs)[number];

  const totalPaid = useMemo(
    () => fees.reduce((acc, f) => acc + f.paidAmount, 0),
    [fees]
  );
  const totalPending = useMemo(
    () => fees.reduce((acc, f) => acc + f.pendingAmount, 0),
    [fees]
  );
  const totalTarget = totalPaid + totalPending;
  const collectionPct = totalTarget > 0 ? Number(((totalPaid / totalTarget) * 100).toFixed(1)) : 0;

  const paidCount = fees.filter((f) => f.status === "Paid").length;
  const partialCount = fees.filter((f) => f.status === "Partial").length;
  const overdueCount = fees.filter((f) => f.status === "Overdue").length;

  const feeColumns: DataTableColumn<FeeRecord>[] = [
    {
      key: "studentName",
      header: "Student",
      sortable: true,
      sortValue: (f) => f.studentName,
      cell: (f) => (
        <div className="min-w-0">
          <p className="font-medium text-neutral-900 truncate">{f.studentName}</p>
          <p className="font-mono text-[11px] text-neutral-500">{f.usn}</p>
        </div>
      ),
    },
    {
      key: "totalFee",
      header: "Assessed",
      align: "right",
      sortable: true,
      sortValue: (f) => f.totalFee,
      cell: (f) => (
        <span className="font-mono text-neutral-700 tabular-nums">{formatINR(f.totalFee)}</span>
      ),
    },
    {
      key: "paidAmount",
      header: "Collected",
      align: "right",
      sortable: true,
      sortValue: (f) => f.paidAmount,
      cell: (f) => (
        <span className="font-mono font-medium text-neutral-900 tabular-nums">
          {formatINR(f.paidAmount)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      align: "right",
      sortable: true,
      sortValue: (f) => f.status,
      cell: (f) => (
        <StatusDot
          variant={
            f.status === "Paid"
              ? "success"
              : f.status === "Partial"
                ? "warning"
                : "danger"
          }
          label={f.status}
        />
      ),
    },
  ];

  const auditColumns: DataTableColumn<AuditRow>[] = [
    {
      key: "timestamp",
      header: "Timestamp",
      cell: (l) => (
        <span className="font-mono text-[11px] text-neutral-500 whitespace-nowrap">
          {l.timestamp}
        </span>
      ),
    },
    {
      key: "user",
      header: "Actor",
      cell: (l) => (
        <div>
          <p className="font-medium text-neutral-900">{l.user}</p>
          <p className="text-[11px] text-neutral-500">{l.role}</p>
        </div>
      ),
    },
    {
      key: "action",
      header: "Action Performed",
      cell: (l) => <span className="text-neutral-800">{l.action}</span>,
    },
    {
      key: "module",
      header: "Module",
      cell: (l) => (
        <Badge variant="neutral" size="sm">
          {l.module}
        </Badge>
      ),
    },
    {
      key: "ipAddress",
      header: "IP Address",
      align: "right",
      hideOnMobile: true,
      cell: (l) => (
        <span className="font-mono text-[11px] text-neutral-400">{l.ipAddress}</span>
      ),
    },
  ];

  return (
    <StaggerGroup className="space-y-6 font-sans">
      {/* Institutional Registrar Hero */}
      <StaggerItem>
        <section className="relative overflow-hidden rounded-[18px] bg-surface-raised hero-mesh shadow-elevated p-5 sm:p-7">
          <div className="hero-grain" aria-hidden="true" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <StatusDot variant="brand" pulse label="College Registrar" />
                <span className="text-neutral-300">·</span>
                <span className="text-neutral-600">
                  Visvesvaraya Administrative Block · Session 2026–27
                </span>
              </div>
              <h1 className="hero-title">Institutional Administration Command</h1>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Navodaya Institute of Technology central registry for tuition realization, B.Tech
                intake verification, staff payroll, and immutable audit compliance.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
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
        </section>
      </StaggerItem>

      {/* Asymmetric Bento Top Row */}
      <StaggerItem>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Fee Collection Ratio Hero Card */}
          <div className="lg:col-span-6 bento-card bg-surface p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="overline-label block">Fee Collection Ratio</span>
                <div className="stat-hero mt-1">
                  <CountUpNumber value={collectionPct} decimals={1} suffix="%" />
                </div>
                <p className="text-xs text-neutral-600 mt-1 tabular-nums">
                  {formatINR(totalPaid)} collected against {formatINR(totalTarget)} assessed
                </p>
              </div>
              <StatusDot
                variant={overdueCount > 0 ? "warning" : "success"}
                label={`${overdueCount} overdue`}
              />
            </div>

            <div className="space-y-2">
              <div className="h-2.5 rounded-full bg-neutral-100 overflow-hidden flex">
                <div
                  className="bg-brand-600 h-full transition-all duration-500"
                  style={{ width: `${collectionPct}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-500 tabular-nums">
                <span>
                  <strong className="text-success font-semibold">{paidCount}</strong> fully cleared
                </span>
                <span>
                  <strong className="text-warning font-semibold">{partialCount}</strong> partial
                  installment
                </span>
                <span>
                  <strong className="text-danger font-semibold">{overdueCount}</strong> overdue notice
                </span>
              </div>
            </div>
          </div>

          {/* Right Complementary Institutional Telemetry */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-2 gap-4">
            <StatCard
              variant="compact"
              label="Enrolled Students"
              value={<CountUpNumber value={department.totalStudents} />}
              trend={{ label: "B.Tech Sem 1–8", tone: "neutral" }}
              icon={<Users className="w-4 h-4" strokeWidth={1.6} />}
            />
            <StatCard
              variant="compact"
              label="Faculty Strength"
              value={<CountUpNumber value={department.totalFaculty} />}
              trend={{ label: "100% Ph.D / M.Tech", tone: "neutral" }}
              icon={<UserCheck className="w-4 h-4" strokeWidth={1.6} />}
            />
            <StatCard
              variant="actionable"
              label="Payroll Ledger"
              value="₹1.24 Cr"
              trend={{ label: "August cycle disbursed", tone: "success" }}
              icon={<CreditCard className="w-4 h-4" strokeWidth={1.6} />}
              className="sm:col-span-3 lg:col-span-2"
              action={
                <Link href="/salary">
                  <Button variant="secondary" size="xs">
                    Review Disbursements
                  </Button>
                </Link>
              }
            />
          </div>
        </div>
      </StaggerItem>

      {/* Main Split: Fee Register & Intake Merit Pipeline */}
      <StaggerItem>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Fee Register Preview */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="section-title">Fee collection status</h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Semester tuition clearance &amp; pending dues
                </p>
              </div>
              <Link
                href="/fees"
                className="text-xs font-medium text-brand-700 hover:underline inline-flex items-center gap-1"
              >
                <span>Fee Register</span>
                <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.6} />
              </Link>
            </div>

            <DataTable
              data={fees}
              columns={feeColumns}
              keyExtractor={(f) => f.id}
              defaultPageSize={5}
              enableDensityToggle={false}
              enableColumnToggle={false}
            />
          </div>

          {/* Admissions Intake Pipeline */}
          <div className="lg:col-span-5 rounded-[14px] bg-surface shadow-card overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-neutral-900">Intake merit pipeline</h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  B.Tech 2026–27 entrance scrutiny
                </p>
              </div>
              <Link href="/admissions" className="text-xs font-medium text-brand-700 hover:underline">
                View All ({admissions.length})
              </Link>
            </div>

            <div className="divide-y divide-border-subtle flex-1">
              {admissions.slice(0, 6).map((adm) => (
                <div
                  key={adm.id}
                  className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-row-hover transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-neutral-900 truncate">
                      {adm.fullName}
                    </p>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      Rank{" "}
                      <span className="font-mono font-medium text-neutral-800">#{adm.rank}</span> (
                      {adm.entranceExam}) · {adm.category}
                    </p>
                  </div>
                  <StatusDot status={adm.status} />
                </div>
              ))}
            </div>

            <div className="p-3.5 border-t border-border-subtle bg-surface-subtle">
              <Link href="/admissions" className="block">
                <Button variant="secondary" size="xs" className="w-full">
                  Process Candidate Verification
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </StaggerItem>

      {/* Immutable Audit Trail */}
      <StaggerItem>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="section-title">Recent system activity &amp; audit trail</h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                Immutable log of marks submissions, fee settlements &amp; sanctions
              </p>
            </div>
            <Link href="/audit-logs" className="text-xs font-medium text-brand-700 hover:underline">
              Full Audit Log
            </Link>
          </div>

          <DataTable
            data={auditLogs.slice(0, 5)}
            columns={auditColumns}
            keyExtractor={(l) => l.id}
            defaultPageSize={5}
            enableDensityToggle={false}
            enableColumnToggle={false}
          />
        </div>
      </StaggerItem>
    </StaggerGroup>
  );
}
