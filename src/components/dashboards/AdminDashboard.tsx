"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  CreditCard,
  UserPlus,
  ChevronRight,
  Users,
  UserCheck,
  Building2,
  ShieldPlus,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StatusDot } from "@/components/ui/StatusDot";
import { StatCard } from "@/components/ui/StatCard";
import { InlineCallout } from "@/components/ui/InlineCallout";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { StaggerGroup, StaggerItem, CountUpNumber } from "@/components/ui/Motion";
import { formatINR } from "@/lib/tokens";
import { FeeRecord } from "@/lib/data/cse-demo-data";

export default function AdminDashboard() {
  const {
    department,
    facultyList,
    studentList,
    fees,
    salaries,
    admissions,
    auditLogs,
    requireAuth,
    setRequireAuth,
    refreshWorkspace,
    showToast,
  } = useDepartment();
  const [enforcingAuth, setEnforcingAuth] = React.useState(false);

  const handleEnforceAuth = async () => {
    setEnforcingAuth(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requireAuth: true }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        showToast(
          "Cannot Enforce Login Yet",
          json?.error || "Verify server configuration before enabling strict authentication.",
          "error"
        );
        return;
      }
      setRequireAuth(true);
      await refreshWorkspace();
      showToast(
        "Authentication Enforced",
        "Direct Entry disabled. All portals now require Login ID and password."
      );
    } catch {
      showToast("Network Error", "Could not update authentication mode.", "error");
    } finally {
      setEnforcingAuth(false);
    }
  };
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

  const totalPayroll = useMemo(
    () => salaries.reduce((acc, s) => acc + s.netSalary, 0),
    [salaries]
  );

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
          {l.timestamp.slice(0, 19).replace("T", " ")}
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
      <StaggerItem>
        <section className="relative overflow-hidden rounded-[18px] bg-surface-raised hero-mesh shadow-elevated p-5 sm:p-7">
          <div className="hero-grain" aria-hidden="true" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <StatusDot variant="brand" pulse label="Administration Office" />
                <span className="text-neutral-300">·</span>
                <span className="text-neutral-600">
                  {department.college} · {department.academicYear}
                </span>
              </div>
              <h1 className="hero-title">Institutional Administration Command</h1>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Central governance for departments, academic sessions, HOD onboarding, tuition
                realization, payroll, and immutable audit compliance.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link href="/masters/departments">
                <Button variant="secondary" size="sm" icon={Building2}>
                  Departments &amp; Masters
                </Button>
              </Link>
              <Link href="/onboarding/hods">
                <Button variant="primary" size="sm" icon={ShieldPlus}>
                  Onboard HODs
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </StaggerItem>

      {!requireAuth && (
        <StaggerItem>
          <InlineCallout
            severity="warning"
            title="Open Onboarding Mode Active — Regular Login Enforcement Off"
            description="Direct Entry is active while you configure departments and generate initial HOD, faculty, and student credentials. Lock authentication before rolling out campus-wide."
            actionLabel={enforcingAuth ? "Locking..." : "Enforce Regular Authentication"}
            onAction={handleEnforceAuth}
          />
        </StaggerItem>
      )}

      <StaggerItem>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-6 bento-card bg-surface p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="overline-label block">Fee Collection Ratio</span>
                <div className="stat-hero mt-1">
                  {fees.length > 0 ? <CountUpNumber value={collectionPct} decimals={1} suffix="%" /> : "-"}
                </div>
                <p className="text-xs text-neutral-600 mt-1 tabular-nums">
                  {formatINR(totalPaid)} collected against {formatINR(totalTarget)} assessed
                </p>
              </div>
              <StatusDot
                variant={overdueCount > 0 ? "warning" : "success"}
                label={fees.length > 0 ? `${overdueCount} overdue` : "No invoices"}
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
                  <strong className="text-success font-semibold">{paidCount}</strong> cleared
                </span>
                <span>
                  <strong className="text-warning font-semibold">{partialCount}</strong> partial
                </span>
                <span>
                  <strong className="text-danger font-semibold">{overdueCount}</strong> overdue
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-2 gap-4">
            <StatCard
              variant="compact"
              label="Enrolled Students"
              value={<CountUpNumber value={studentList.length} />}
              trend={{ label: studentList.length > 0 ? "Active directory" : "Awaiting student onboarding", tone: "neutral" }}
              icon={<Users className="w-4 h-4" strokeWidth={1.6} />}
            />
            <StatCard
              variant="compact"
              label="Faculty Strength"
              value={<CountUpNumber value={facultyList.length} />}
              trend={{ label: facultyList.length > 0 ? "Active faculty" : "HODs onboard faculty", tone: "neutral" }}
              icon={<UserCheck className="w-4 h-4" strokeWidth={1.6} />}
            />
            <StatCard
              variant="actionable"
              label="Payroll Ledger"
              value={salaries.length > 0 ? formatINR(totalPayroll) : "₹0"}
              trend={{
                label: salaries.length > 0 ? `${salaries.length} payroll record(s)` : "No salary records yet",
                tone: salaries.length > 0 ? "success" : "neutral",
              }}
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

      <StaggerItem>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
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

            {fees.length === 0 ? (
              <div className="bento-card p-6 bg-surface">
                <EmptyState
                  title="No fee invoices recorded"
                  description="Student tuition and fee ledgers will display here as records are generated."
                  actionLabel="Open Fee Management"
                  onAction={() => window.location.assign("/fees")}
                />
              </div>
            ) : (
              <DataTable
                data={fees}
                columns={feeColumns}
                keyExtractor={(f) => f.id}
                defaultPageSize={5}
                enableDensityToggle={false}
                enableColumnToggle={false}
              />
            )}
          </div>

          <div className="lg:col-span-5 rounded-[14px] bg-surface shadow-card overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-neutral-900">Intake merit pipeline</h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Admission applications &amp; verification
                </p>
              </div>
              <Link href="/admissions" className="text-xs font-medium text-brand-700 hover:underline">
                View All ({admissions.length})
              </Link>
            </div>

            {admissions.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No admission applications"
                  description="Start by setting up Departments, Academic Years, Sections, and onboarding HODs."
                  actionLabel="Configure Masters"
                  onAction={() => window.location.assign("/masters/departments")}
                />
              </div>
            ) : (
              <div className="divide-y divide-border-subtle flex-1">
                {admissions.slice(0, 6).map((adm) => (
                  <div
                    key={adm.id}
                    className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-row-hover transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-neutral-900 truncate">{adm.fullName}</p>
                      <p className="text-[11px] text-neutral-500 mt-0.5">
                        {adm.appNumber} · {adm.entranceExam}
                      </p>
                    </div>
                    <StatusDot status={adm.status} />
                  </div>
                ))}
              </div>
            )}

            <div className="p-3.5 border-t border-border-subtle bg-surface-subtle">
              <Link href="/admissions" className="block">
                <Button variant="secondary" size="xs" className="w-full" icon={UserPlus}>
                  Open Admissions Desk
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </StaggerItem>

      <StaggerItem>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="section-title">Recent system activity &amp; audit trail</h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                Server-recorded authentication, onboarding &amp; security events
              </p>
            </div>
            <Link href="/audit-logs" className="text-xs font-medium text-brand-700 hover:underline">
              Full Audit Log
            </Link>
          </div>

          {auditLogs.length === 0 ? (
            <div className="bento-card p-6 bg-surface">
              <EmptyState
                title="No audit events logged yet"
                description="Account creations, sign-ins, resets, and permission checks appear here."
              />
            </div>
          ) : (
            <DataTable
              data={auditLogs.slice(0, 5)}
              columns={auditColumns}
              keyExtractor={(l) => l.id}
              defaultPageSize={5}
              enableDensityToggle={false}
              enableColumnToggle={false}
            />
          )}
        </div>
      </StaggerItem>
    </StaggerGroup>
  );
}
