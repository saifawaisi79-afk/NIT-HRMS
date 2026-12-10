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
    <div className="space-y-5 animate-fade-in text-slate-800">
      <Breadcrumbs items={[{ label: "Administration" }, { label: "Institutional Audit Trail", href: "/audit-logs" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Institutional Audit Trail &amp; Security Logs
            </h1>
            <Badge variant="brand">Immutable Compliance Ledger</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Tamper-evident record of administrative changes, attendance entries, marks submission, and approvals
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => showToast("Audit Logs Exported", "Compliance audit log CSV downloaded.")}
          leftIcon={<Download className="w-3.5 h-3.5" />}
        >
          Export Security Audit
        </Button>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search audit trail by user, action or module..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md outline-none focus:border-slate-500"
            />
          </div>

          <div className="flex items-center gap-1 text-xs">
            {["All", "HOD", "Faculty", "Super Admin"].map((rf) => (
              <button
                key={rf}
                onClick={() => setRoleFilter(rf)}
                className={`px-2.5 py-1 font-medium rounded-md transition ${
                  roleFilter === rf
                    ? "bg-brand-50 text-brand-700 font-medium border border-brand-200"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {rf}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px] font-semibold">
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Acting User</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Action Performed</th>
                <th className="py-2.5 px-3">System Module</th>
                <th className="py-2.5 px-3 text-right">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px] tabular-nums">{log.timestamp}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{log.user}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700">
                      {log.role}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-800">{log.action}</td>
                  <td className="py-2.5 px-3 font-semibold text-brand">{log.module}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-500 text-[11px] tabular-nums">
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
