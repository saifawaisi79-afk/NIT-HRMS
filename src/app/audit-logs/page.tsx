"use client";

import React, { useMemo, useState } from "react";
import { ScrollText, Search, Download } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";

export default function AuditLogsPage() {
  const { auditLogs, showToast } = useDepartment();
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("All");

  type LogRow = (typeof auditLogs)[number];

  const filteredLogs = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return auditLogs.filter((log) => {
      const matchesSearch =
        !q ||
        log.action.toLowerCase().includes(q) ||
        log.user.toLowerCase().includes(q) ||
        log.module.toLowerCase().includes(q);
      const matchesRole = roleFilter === "All" || log.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [auditLogs, searchTerm, roleFilter]);

  const columns: DataTableColumn<LogRow>[] = [
    {
      key: "timestamp",
      header: "Timestamp",
      sortable: true,
      sortValue: (l) => l.timestamp,
      cell: (log) => (
        <span className="text-neutral-500 font-mono text-[11px] tabular-nums whitespace-nowrap">
          {log.timestamp}
        </span>
      ),
    },
    {
      key: "user",
      header: "Acting User",
      sortable: true,
      sortValue: (l) => l.user,
      cell: (log) => <span className="font-medium text-neutral-900">{log.user}</span>,
    },
    {
      key: "role",
      header: "Role",
      cell: (log) => (
        <Badge
          variant={
            log.role === "Super Admin"
              ? "brand"
              : log.role === "HOD"
                ? "info"
                : "neutral"
          }
        >
          {log.role}
        </Badge>
      ),
    },
    {
      key: "action",
      header: "Action Performed",
      cell: (log) => <span className="text-neutral-700">{log.action}</span>,
    },
    {
      key: "module",
      header: "System Module",
      cell: (log) => <span className="font-medium text-brand-700">{log.module}</span>,
    },
    {
      key: "ipAddress",
      header: "IP Address",
      align: "right",
      hideOnMobile: true,
      cell: (log) => (
        <span className="font-mono text-neutral-500 text-[11px] tabular-nums">
          {log.ipAddress}
        </span>
      ),
    },
  ];

  return (
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Administration" }, { label: "Institutional Audit Trail" }]}
          title="Institutional Audit Trail & Security Logs"
          subtitle="Tamper-evident log of marks submissions, attendance updates, approvals, and administrative edits."
          meta={<Badge variant="brand">Immutable Compliance Ledger</Badge>}
          actions={
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                showToast("Audit Logs Exported", "Compliance audit log CSV downloaded.")
              }
              icon={Download}
            >
              Export Security Audit
            </Button>
          }
        />
      </StaggerItem>

      <StaggerItem className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Tabs
            items={["All", "HOD", "Faculty", "Super Admin"].map((rf) => ({ id: rf, label: rf }))}
            activeId={roleFilter}
            onChange={setRoleFilter}
            layoutId="audit-role-tabs"
          />

          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search user, action or module..."
              className="w-full h-9 pl-8 pr-3 text-xs text-neutral-900 bg-surface border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] placeholder:text-neutral-400"
            />
          </div>
        </div>

        <DataTable
          data={filteredLogs}
          columns={columns}
          keyExtractor={(l) => l.id}
          emptyTitle="No audit entries found"
          emptyDescription="Adjust your search criteria or switch role filter."
        />
      </StaggerItem>
    </StaggerGroup>
  );
}
