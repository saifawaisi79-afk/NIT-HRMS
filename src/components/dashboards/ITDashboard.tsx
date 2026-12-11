"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Server,
  Database,
  Cpu,
  HardDrive,
  Wifi,
  GitBranch,
  Eye,
  Settings,
  AlertTriangle,
  Activity,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const services = [
  { name: "CSE Nexus Web App", status: "Operational", uptime: "99.98%", latency: "38ms", env: "Production" },
  { name: "Student Portal API", status: "Operational", uptime: "99.95%", latency: "52ms", env: "Production" },
  { name: "Attendance Service", status: "Operational", uptime: "99.91%", latency: "21ms", env: "Production" },
  { name: "Fee Payment Gateway", status: "Degraded", uptime: "98.20%", latency: "312ms", env: "Production" },
  { name: "Timetable Engine", status: "Operational", uptime: "100%", latency: "14ms", env: "Production" },
  { name: "Document Storage (S3)", status: "Operational", uptime: "99.99%", latency: "88ms", env: "Production" },
  { name: "SMS / Email Notifier", status: "Maintenance", uptime: "—", latency: "—", env: "Maintenance" },
  { name: "Analytics Dashboard", status: "Operational", uptime: "99.80%", latency: "64ms", env: "Production" },
];

const recentDeployments = [
  { id: "dep-001", service: "CSE Nexus Web App", version: "v3.4.2", by: "Saif Awaisi", time: "Today, 08:15 AM", status: "Success", env: "Production" },
  { id: "dep-002", service: "Student Portal API", version: "v2.1.8", by: "Preethi V.", time: "Yesterday, 06:45 PM", status: "Success", env: "Production" },
  { id: "dep-003", service: "Fee Payment Gateway", version: "v1.9.1", by: "Arjun Dev", time: "Yesterday, 02:30 PM", status: "Failed", env: "Production" },
  { id: "dep-004", service: "Attendance Service", version: "v4.0.0", by: "Saif Awaisi", time: "Sep 3, 11:00 AM", status: "Success", env: "Staging" },
  { id: "dep-005", service: "Analytics Dashboard", version: "v2.3.1", by: "Nisha R.", time: "Sep 2, 04:20 PM", status: "Success", env: "Production" },
];

const openIncidents = [
  { id: "INC-2041", title: "Fee Gateway High Latency (>300ms)", severity: "High", service: "Fee Payment Gateway", opened: "3h ago", assignee: "Arjun Dev" },
  { id: "INC-2038", title: "SMS OTP delivery delays (Airtel route)", severity: "Medium", service: "SMS / Email Notifier", opened: "1d ago", assignee: "Nisha R." },
  { id: "INC-2035", title: "Document upload timeout for files >50MB", severity: "Low", service: "Document Storage (S3)", opened: "2d ago", assignee: "Preethi V." },
];

const systemMetrics = [
  { label: "CPU Usage", value: 42, unit: "%", icon: Cpu },
  { label: "RAM Usage", value: 67, unit: "%", icon: HardDrive },
  { label: "Disk Usage", value: 54, unit: "%", icon: Database },
  { label: "Network I/O", value: 89, unit: "Mbps", icon: Wifi },
];

export default function ITDashboard() {
  const { auditLogs } = useDepartment();
  const [selectedTab, setSelectedTab] = useState<"services" | "deployments">("services");

  const operationalCount = services.filter((s) => s.status === "Operational").length;
  const degradedCount = services.filter((s) => s.status === "Degraded").length;
  const maintenanceCount = services.filter((s) => s.status === "Maintenance").length;

  return (
    <div className="space-y-5 animate-fade-in font-sans">
      {/* Header */}
      <div className="p-4 sm:p-5 bg-surface border border-neutral-200 border-t-[3px] border-t-brand-700 rounded-[10px] shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-semibold text-neutral-900 tracking-tight">
              IT Infrastructure &amp; Engineering Console
            </h1>
            <Badge variant="brand" size="sm">
              DevOps &amp; Infra
            </Badge>
          </div>
          <p className="text-xs text-neutral-600 mt-0.5">
            CSE Nexus Platform Engineering • Academic Microservices Cluster
          </p>
          <p className="text-[11px] text-neutral-500 mt-0.5">
            Systems Architect Desk • Campus Network Center • Navodaya Institute of Technology
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/audit-logs">
            <Button variant="secondary" size="sm" icon={Eye}>
              Audit Logs
            </Button>
          </Link>
          <Link href="/settings">
            <Button variant="primary" size="sm" icon={Settings}>
              System Settings
            </Button>
          </Link>
        </div>
      </div>

      {/* Service Health Strip */}
      <div className="p-3.5 bg-surface border border-neutral-200 rounded-[10px] shadow-card flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-500">
            Cluster Health:
          </span>
          <Badge variant="success" size="sm" dot>
            {operationalCount} Operational
          </Badge>
          {degradedCount > 0 && (
            <Badge variant="warning" size="sm" dot>
              {degradedCount} Degraded
            </Badge>
          )}
          {maintenanceCount > 0 && (
            <Badge variant="neutral" size="sm" dot>
              {maintenanceCount} Maintenance
            </Badge>
          )}
        </div>
        <span className="text-[11px] font-mono text-neutral-500 tabular-nums">
          Uptime 99.8% • Avg Latency 46ms
        </span>
      </div>

      {/* 4 Core Infrastructure KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              Monitored Services
            </span>
            <Server className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            {services.length} Services
          </p>
          <span className="text-[11px] text-success font-medium block mt-auto pt-1">{operationalCount} Online</span>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              Open Incidents
            </span>
            <AlertTriangle className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            {openIncidents.length}
          </p>
          <span className="text-[11px] text-warning font-medium block mt-auto pt-1">1 High Severity</span>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              Recent Deployments
            </span>
            <GitBranch className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            {recentDeployments.length}
          </p>
          <span className="text-[11px] text-neutral-500 font-medium block mt-auto pt-1">4 Succeeded, 1 Failed</span>
        </div>

        <div className="p-4 bg-surface border border-neutral-200 rounded-[10px] shadow-card hover:border-neutral-300 transition-all duration-150 flex flex-col">
          <div className="flex items-start sm:items-center justify-between gap-2 min-h-[32px] sm:min-h-0">
            <span className="overline-label">
              System Audit Events
            </span>
            <Activity className="w-4 h-4 text-neutral-400 shrink-0" strokeWidth={1.75} />
          </div>
          <p className="stat-value mt-1.5 whitespace-nowrap">
            {auditLogs.length} Events
          </p>
          <span className="text-[11px] text-neutral-500 font-medium block mt-auto pt-1">Immutable Trail Active</span>
        </div>
      </div>

      {/* Main Grid: Resource Utilization & Open Incidents */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Resource Monitor */}
        <div className="lg:col-span-5 bg-surface border border-neutral-200 rounded-[10px] shadow-card flex flex-col">
          <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-neutral-900">
                Instance resources
              </h2>
              <p className="text-[11px] text-neutral-500 mt-0.5">Host cluster: t3.xlarge (ap-south-1)</p>
            </div>
            <Badge variant="neutral" size="sm">
              Live
            </Badge>
          </div>

          <div className="p-4 space-y-4 flex-1">
            {systemMetrics.map((m) => {
              const Icon = m.icon;
              return (
                <div key={m.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-neutral-700 flex items-center gap-1.5">
                      <Icon strokeWidth={1.5} className="w-4 h-4 text-neutral-400" />
                      {m.label}
                    </span>
                    <span className="font-mono text-xs font-semibold text-neutral-900 tabular-nums">
                      {m.value}{m.unit}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-neutral-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand-700 transition-all duration-300"
                      style={{ width: `${m.label === "Network I/O" ? Math.min((m.value / 200) * 100, 100) : m.value}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Open Incidents */}
        <div className="lg:col-span-7 bg-surface border border-neutral-200 rounded-[10px] shadow-card flex flex-col">
          <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-neutral-900">
                Active incident queue
              </h2>
              <p className="text-[11px] text-neutral-500 mt-0.5">Production telemetry &amp; service alerts</p>
            </div>
            <Badge variant="warning" size="sm">
              {openIncidents.length} Unresolved
            </Badge>
          </div>

          <div className="divide-y divide-neutral-200 flex-1">
            {openIncidents.map((inc) => (
              <div key={inc.id} className="p-3.5 flex items-start justify-between gap-3 hover:bg-row-hover transition-colors">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-neutral-900">{inc.id}</span>
                    <Badge variant={inc.severity === "High" ? "danger" : inc.severity === "Medium" ? "warning" : "info"} size="sm">
                      {inc.severity}
                    </Badge>
                  </div>
                  <h3 className="text-xs font-medium text-neutral-900 mt-1">{inc.title}</h3>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    {inc.service} • Opened {inc.opened} • Assignee: <span className="font-medium text-neutral-700">{inc.assignee}</span>
                  </p>
                </div>
                <Button variant="secondary" size="xs">
                  View Runbook
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Services & Deployments Table Tabs */}
      <div className="bg-surface border border-neutral-200 rounded-[10px] shadow-card overflow-hidden">
        <div className="p-4 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-neutral-900">
              Microservices &amp; CI/CD pipeline
            </h2>
            <p className="text-[11px] text-neutral-500 mt-0.5">Service health endpoints and deployment history</p>
          </div>
          <div className="flex items-center gap-1 bg-neutral-100 p-0.5 rounded-[6px] border border-neutral-200 self-start sm:self-auto">
            <button
              onClick={() => setSelectedTab("services")}
              className={`px-2.5 py-1 text-xs rounded-[5px] transition-colors duration-150 ${
                selectedTab === "services" ? "bg-surface font-semibold text-neutral-900 border border-neutral-200" : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              Services
            </button>
            <button
              onClick={() => setSelectedTab("deployments")}
              className={`px-2.5 py-1 text-xs rounded-[5px] transition-colors duration-150 ${
                selectedTab === "deployments" ? "bg-brand-50 font-semibold text-brand-700 border border-brand-100" : "border border-transparent text-neutral-600 hover:text-neutral-900"
              }`}
            >
              Deployments
            </button>
          </div>
        </div>

        {selectedTab === "services" && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="sticky top-0 z-10 bg-surface-subtle border-b border-neutral-200 text-neutral-500 text-[11px] font-semibold uppercase tracking-[0.06em]">
                <tr>
                  <th className="py-2.5 px-3.5 whitespace-nowrap">Service Name</th>
                  <th className="py-2.5 px-3.5 whitespace-nowrap">Environment</th>
                  <th className="py-2.5 px-3.5 text-center whitespace-nowrap">Uptime</th>
                  <th className="py-2.5 px-3.5 text-center whitespace-nowrap">Latency</th>
                  <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Health Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 font-normal">
                {services.map((s, idx) => (
                  <tr key={idx} className="h-11 hover:bg-row-hover transition-colors">
                    <td className="py-2.5 px-3.5 font-medium text-neutral-900 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Server strokeWidth={1.5} className="w-4 h-4 text-neutral-400 shrink-0" />
                        <span>{s.name}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      <Badge variant="neutral" size="sm">{s.env}</Badge>
                    </td>
                    <td className="py-2.5 px-3.5 text-center font-mono text-neutral-800 tabular-nums whitespace-nowrap">{s.uptime}</td>
                    <td className="py-2.5 px-3.5 text-center font-mono text-neutral-600 tabular-nums whitespace-nowrap">{s.latency}</td>
                    <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                      <Badge
                        variant={s.status === "Operational" ? "success" : s.status === "Degraded" ? "warning" : "neutral"}
                        size="sm"
                        dot
                      >
                        {s.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {selectedTab === "deployments" && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="sticky top-0 z-10 bg-surface-subtle border-b border-neutral-200 text-neutral-500 text-[11px] font-semibold uppercase tracking-[0.06em]">
                <tr>
                  <th className="py-2.5 px-3.5 whitespace-nowrap">Service</th>
                  <th className="py-2.5 px-3.5 whitespace-nowrap">Version</th>
                  <th className="py-2.5 px-3.5 whitespace-nowrap">Engineer</th>
                  <th className="py-2.5 px-3.5 whitespace-nowrap">Timestamp</th>
                  <th className="py-2.5 px-3.5 whitespace-nowrap">Env</th>
                  <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 font-normal">
                {recentDeployments.map((d) => (
                  <tr key={d.id} className="h-11 hover:bg-row-hover transition-colors">
                    <td className="py-2.5 px-3.5 font-medium text-neutral-900 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <GitBranch strokeWidth={1.5} className="w-4 h-4 text-neutral-400 shrink-0" />
                        <span>{d.service}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3.5 font-mono font-medium text-neutral-800 text-[11px] whitespace-nowrap">{d.version}</td>
                    <td className="py-2.5 px-3.5 text-neutral-700 whitespace-nowrap">{d.by}</td>
                    <td className="py-2.5 px-3.5 text-neutral-500 font-mono text-[11px] whitespace-nowrap">{d.time}</td>
                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      <Badge variant="neutral" size="sm">{d.env}</Badge>
                    </td>
                    <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                      <Badge variant={d.status === "Success" ? "success" : "danger"} size="sm">
                        {d.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
