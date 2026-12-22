"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, Search } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { ErrorState } from "@/components/ui/ErrorState";
import { TableSkeleton } from "@/components/ui/SkeletonLoader";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";
import { buildSafeCsv } from "@/lib/csv";

interface AuditEntry {
  id: string;
  actorLoginId: string | null;
  actorName: string | null;
  actorRole: string | null;
  targetLoginId: string | null;
  action: string;
  module: string;
  summary: string;
  ipAddress: string | null;
  createdAt: string;
}

export default function AuditLogsPage() {
  const { showToast } = useDepartment();

  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("All");
  const [actionFilter, setActionFilter] = useState<string>("All");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        limit: "25",
        ...(searchTerm.trim() ? { q: searchTerm.trim() } : {}),
        ...(roleFilter !== "All" ? { role: roleFilter } : {}),
        ...(actionFilter !== "All" ? { action: actionFilter } : {}),
      });
      const res = await fetch(`/api/audit-logs?${qs.toString()}`, { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.error || "Could not load audit trail.");
        return;
      }
      setLogs(json.data || []);
      setTotalPages(json.pagination?.totalPages || 1);
      setTotalCount(json.pagination?.total || 0);
    } catch {
      setError("Network error while fetching audit trail.");
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, roleFilter, actionFilter]);

  useEffect(() => {
    const t = setTimeout(() => void loadLogs(), 180);
    return () => clearTimeout(t);
  }, [loadLogs]);

  const handleExportCsv = () => {
    const csv = buildSafeCsv(
      ["Timestamp", "Actor Name", "Actor Login ID", "Role", "Action", "Target ID", "Module", "Summary", "IP"],
      logs.map((l) => [
        new Date(l.createdAt).toISOString(),
        l.actorName || "-",
        l.actorLoginId || "-",
        l.actorRole || "-",
        l.action,
        l.targetLoginId || "-",
        l.module,
        l.summary,
        l.ipAddress || "-",
      ])
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit-trail-page-${page}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Audit Exported", "Security audit log CSV downloaded (formula-safe).");
  };

  const columns: DataTableColumn<AuditEntry>[] = [
    {
      key: "createdAt",
      header: "Timestamp",
      cell: (log) => (
        <span className="text-neutral-500 font-mono text-[11px] tabular-nums whitespace-nowrap">
          {new Date(log.createdAt).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "actor",
      header: "Acting User",
      cell: (log) => (
        <div>
          <p className="font-medium text-neutral-900">{log.actorName || log.actorLoginId || "System"}</p>
          {log.actorLoginId && (
            <p className="font-mono text-[10px] text-neutral-500">{log.actorLoginId}</p>
          )}
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      cell: (log) => (
        <Badge
          variant={
            log.actorRole === "ADMIN"
              ? "brand"
              : log.actorRole === "HOD"
                ? "info"
                : "neutral"
          }
        >
          {log.actorRole || "SYSTEM"}
        </Badge>
      ),
    },
    {
      key: "action",
      header: "Event",
      cell: (log) => <span className="font-mono text-[11px] font-medium text-neutral-800">{log.action}</span>,
    },
    {
      key: "summary",
      header: "Description",
      cell: (log) => <span className="text-neutral-700">{log.summary}</span>,
    },
    {
      key: "module",
      header: "Module",
      cell: (log) => <span className="font-medium text-brand-700">{log.module}</span>,
    },
    {
      key: "ipAddress",
      header: "IP",
      align: "right",
      hideOnMobile: true,
      cell: (log) => (
        <span className="font-mono text-neutral-500 text-[11px] tabular-nums">
          {log.ipAddress || "-"}
        </span>
      ),
    },
  ];

  return (
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Governance" }, { label: "Institutional Audit Trail" }]}
          title="Institutional Audit Trail & Security Logs"
          subtitle="Server-recorded history of authentication, onboarding, credential resets, and RBAC events."
          meta={<Badge variant="brand">{totalCount} Events</Badge>}
          actions={
            <Button
              variant="secondary"
              size="sm"
              onClick={handleExportCsv}
              disabled={logs.length === 0}
              icon={Download}
            >
              Export Security Audit
            </Button>
          }
        />
      </StaggerItem>

      <StaggerItem className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <Tabs
            items={["All", "ADMIN", "HOD", "FACULTY", "STUDENT"].map((rf) => ({
              id: rf,
              label: rf === "All" ? "All Roles" : rf,
            }))}
            activeId={roleFilter}
            onChange={(v) => {
              setRoleFilter(v);
              setPage(1);
            }}
            layoutId="audit-role-tabs"
          />

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by audit event action"
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 px-3 text-xs bg-surface text-neutral-800 border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600"
            >
              <option value="All">All Actions</option>
              <option value="USER_CREATED">User Created</option>
              <option value="USER_EDITED">User Edited</option>
              <option value="USER_DEACTIVATED">User Deactivated</option>
              <option value="USER_REACTIVATED">User Reactivated</option>
              <option value="PASSWORD_RESET">Password Reset</option>
              <option value="CREDENTIALS_REGENERATED">Credentials Regenerated</option>
              <option value="BULK_IMPORT">Bulk Import</option>
              <option value="LOGIN_SUCCESS">Login Success</option>
              <option value="LOGIN_FAILED">Login Failed</option>
              <option value="PERMISSION_DENIED">Permission Denied</option>
            </select>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                placeholder="Search ID, summary or module..."
                className="w-full h-9 pl-8 pr-3 text-xs text-neutral-900 bg-surface border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] placeholder:text-neutral-400"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={6} columns={6} />
        ) : error ? (
          <ErrorState title="Audit Trail Error" message={error} onRetry={loadLogs} />
        ) : (
          <>
            <DataTable
              data={logs}
              columns={columns}
              keyExtractor={(l) => l.id}
              emptyTitle="No audit entries match filters"
              emptyDescription="Authentication events, account creations, and resets will appear here."
            />

            {totalPages > 1 && (
              <div className="flex items-center justify-between text-xs text-neutral-500 pt-2">
                <span>
                  Page {page} of {totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="xs"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="secondary"
                    size="xs"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </StaggerItem>
    </StaggerGroup>
  );
}
