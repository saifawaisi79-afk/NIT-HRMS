"use client";

import React, { useState } from "react";
import {
  ScrollText,
  Search,
  ShieldCheck,
  Download,
  Clock,
  Filter,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function AuditLogsPage() {
  const { auditLogs, showToast } = useDepartment();
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("All");

  const filteredLogs = auditLogs.filter((log) => {
    const matchesSearch =
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.module.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "All" || log.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-5 animate-fade-in text-neutral-800">
      <Breadcrumbs items={[{ label: "Administration" }, { label: "Institutional Audit Trail", href: "/audit-logs" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="page-title text-neutral-900">
              Institutional Audit Trail &amp; Security Logs
            </h1>
            <Badge variant="brand">Immutable Compliance Ledger</Badge>
          </div>
          <p className="text-xs text-neutral-500 mt-1">
            Tamper-evident record of administrative changes, attendance entries, marks submission, and approvals
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          className="self-start sm:self-auto shrink-0"
          onClick={() => showToast("Audit Logs Exported", "Compliance audit log CSV downloaded.")}
          leftIcon={<Download className="w-3.5 h-3.5" />}
        >
          Export Security Audit
        </Button>
      </div>

      {/* Main Table Container */}
      <div className="bg-surface rounded-[10px] border border-neutral-200 p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search audit trail by user, action or module..."
              className="w-full pl-8 pr-3 py-1.5 text-xs text-neutral-900 bg-surface-subtle border border-neutral-200 rounded-[6px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] focus:bg-surface placeholder:text-neutral-400 transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs flex-wrap">
            {["All", "HOD", "Faculty", "Super Admin"].map((rf) => (
              <button
                key={rf}
                onClick={() => setRoleFilter(rf)}
                className={`px-2.5 py-1 font-medium rounded-[6px] border transition-colors ${
                  roleFilter === rf
                    ? "bg-brand-50 text-brand-700 border-brand-100"
                    : "bg-surface text-neutral-600 border-neutral-200 hover:bg-neutral-50 hover:text-neutral-900"
                }`}
              >
                {rf}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="sticky top-0 z-10 border-b border-neutral-200 bg-surface-subtle text-neutral-500 uppercase tracking-[0.06em] text-[11px] font-semibold">
              <tr>
                <th className="py-2.5 px-3 whitespace-nowrap">Timestamp</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Acting User</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Role</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Action Performed</th>
                <th className="py-2.5 px-3 whitespace-nowrap">System Module</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="h-11 hover:bg-row-hover transition-colors">
                  <td className="py-2.5 px-3 text-neutral-500 font-mono text-[11px] tabular-nums whitespace-nowrap">{log.timestamp}</td>
                  <td className="py-2.5 px-3 font-medium text-neutral-900 whitespace-nowrap">{log.user}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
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
                  </td>
                  <td className="py-2.5 px-3 text-neutral-700 min-w-[220px]">{log.action}</td>
                  <td className="py-2.5 px-3 font-medium text-brand-700 whitespace-nowrap">{log.module}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-neutral-500 text-[11px] tabular-nums whitespace-nowrap">
                    {log.ipAddress}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredLogs.length === 0 && (
          <EmptyState
            icon={ScrollText}
            title="No audit entries found"
            description="Adjust your search criteria or switch role filter."
          />
        )}
      </div>
    </div>
  );
}
