"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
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
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StatusDot } from "@/components/ui/StatusDot";
import { StatCard } from "@/components/ui/StatCard";
import { Tabs } from "@/components/ui/Tabs";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { Drawer } from "@/components/ui/Drawer";
import { StaggerGroup, StaggerItem, CountUpNumber } from "@/components/ui/Motion";
import { MOTION_EASINGS } from "@/lib/motion";

interface ServiceItem {
  name: string;
  status: string;
  uptime: string;
  latency: string;
  env: string;
}

interface DeploymentItem {
  id: string;
  service: string;
  version: string;
  by: string;
  time: string;
  status: string;
  env: string;
}

interface IncidentItem {
  id: string;
  title: string;
  severity: string;
  service: string;
  opened: string;
  assignee: string;
  runbook: string[];
}

const services: ServiceItem[] = [
  { name: "CSE Nexus Web App", status: "Operational", uptime: "99.98%", latency: "38ms", env: "Production" },
  { name: "Student Portal API", status: "Operational", uptime: "99.95%", latency: "52ms", env: "Production" },
  { name: "Attendance Service", status: "Operational", uptime: "99.91%", latency: "21ms", env: "Production" },
  { name: "Fee Payment Gateway", status: "Degraded", uptime: "98.20%", latency: "312ms", env: "Production" },
  { name: "Timetable Engine", status: "Operational", uptime: "100%", latency: "14ms", env: "Production" },
  { name: "Document Storage (S3)", status: "Operational", uptime: "99.99%", latency: "88ms", env: "Production" },
  { name: "SMS / Email Notifier", status: "Maintenance", uptime: "—", latency: "—", env: "Maintenance" },
  { name: "Analytics Dashboard", status: "Operational", uptime: "99.80%", latency: "64ms", env: "Production" },
];

const recentDeployments: DeploymentItem[] = [
  { id: "dep-001", service: "CSE Nexus Web App", version: "v3.4.2", by: "Saif Awaisi", time: "Today, 08:15 AM", status: "Success", env: "Production" },
  { id: "dep-002", service: "Student Portal API", version: "v2.1.8", by: "Preethi V.", time: "Yesterday, 06:45 PM", status: "Success", env: "Production" },
  { id: "dep-003", service: "Fee Payment Gateway", version: "v1.9.1", by: "Arjun Dev", time: "Yesterday, 02:30 PM", status: "Failed", env: "Production" },
  { id: "dep-004", service: "Attendance Service", version: "v4.0.0", by: "Saif Awaisi", time: "Sep 3, 11:00 AM", status: "Success", env: "Staging" },
  { id: "dep-005", service: "Analytics Dashboard", version: "v2.3.1", by: "Nisha R.", time: "Sep 2, 04:20 PM", status: "Success", env: "Production" },
];

const openIncidents: IncidentItem[] = [
  {
    id: "INC-2041",
    title: "Fee Gateway High Latency (>300ms)",
    severity: "High",
    service: "Fee Payment Gateway",
    opened: "3h ago",
    assignee: "Arjun Dev",
    runbook: [
      "Verify upstream Razorpay/HDFC webhook pool saturation in ap-south-1.",
      "Switch checkout retry backoff to exponential mode and drain stalled sockets.",
      "Confirm 99th percentile latency returns below 120ms for 10 consecutive minutes.",
    ],
  },
  {
    id: "INC-2038",
    title: "SMS OTP delivery delays (Airtel route)",
    severity: "Medium",
    service: "SMS / Email Notifier",
    opened: "1d ago",
    assignee: "Nisha R.",
    runbook: [
      "Fail over DLT transactional template delivery to secondary Jio carrier route.",
      "Monitor dead-letter queue depth for pending OTP dispatches.",
    ],
  },
  {
    id: "INC-2035",
    title: "Document upload timeout for files >50MB",
    severity: "Low",
    service: "Document Storage (S3)",
    opened: "2d ago",
    assignee: "Preethi V.",
    runbook: [
      "Ensure multipart pre-signed URL chunk size is set to 10MB.",
      "Audit proxy client_max_body_size override on edge gateway.",
    ],
  },
];

const systemMetrics = [
  { label: "CPU Usage", value: 42, unit: "%", icon: Cpu },
  { label: "RAM Usage", value: 67, unit: "%", icon: HardDrive },
  { label: "Disk Usage", value: 54, unit: "%", icon: Database },
  { label: "Network I/O", value: 89, unit: "Mbps", icon: Wifi },
];

export default function ITDashboard() {
  const prefersReduced = useReducedMotion();
  const { auditLogs } = useDepartment();
  const [selectedTab, setSelectedTab] = useState<string>("services");
  const [activeIncident, setActiveIncident] = useState<IncidentItem | null>(null);

  const operationalCount = services.filter((s) => s.status === "Operational").length;
  const degradedCount = services.filter((s) => s.status === "Degraded").length;
  const maintenanceCount = services.filter((s) => s.status === "Maintenance").length;

  const serviceColumns: DataTableColumn<ServiceItem>[] = [
    {
      key: "name",
      header: "Service Name",
      sortable: true,
      sortValue: (s) => s.name,
      cell: (s) => (
        <div className="flex items-center gap-2 font-medium text-neutral-900">
          <Server strokeWidth={1.5} className="w-4 h-4 text-neutral-400 shrink-0" />
          <span>{s.name}</span>
        </div>
      ),
    },
    {
      key: "env",
      header: "Environment",
      cell: (s) => (
        <Badge variant="neutral" size="sm">
          {s.env}
        </Badge>
      ),
    },
    {
      key: "uptime",
      header: "Uptime",
      align: "right",
      cell: (s) => <span className="font-mono text-neutral-800 tabular-nums">{s.uptime}</span>,
    },
    {
      key: "latency",
      header: "P95 Latency",
      align: "right",
      cell: (s) => <span className="font-mono text-neutral-600 tabular-nums">{s.latency}</span>,
    },
    {
      key: "status",
      header: "Health",
      align: "right",
      cell: (s) => (
        <StatusDot
          variant={
            s.status === "Operational"
              ? "success"
              : s.status === "Degraded"
                ? "warning"
                : "neutral"
          }
          pulse={s.status === "Operational"}
          label={s.status}
        />
      ),
    },
  ];

  const deploymentColumns: DataTableColumn<DeploymentItem>[] = [
    {
      key: "service",
      header: "Service",
      sortable: true,
      sortValue: (d) => d.service,
      cell: (d) => (
        <div className="flex items-center gap-2 font-medium text-neutral-900">
          <GitBranch strokeWidth={1.5} className="w-4 h-4 text-neutral-400 shrink-0" />
          <span>{d.service}</span>
        </div>
      ),
    },
    {
      key: "version",
      header: "Release",
      cell: (d) => <span className="font-mono text-xs text-neutral-800">{d.version}</span>,
    },
    {
      key: "by",
      header: "Engineer",
      cell: (d) => <span className="text-neutral-700">{d.by}</span>,
    },
    {
      key: "time",
      header: "Timestamp",
      cell: (d) => <span className="font-mono text-[11px] text-neutral-500">{d.time}</span>,
    },
    {
      key: "env",
      header: "Target",
      cell: (d) => (
        <Badge variant="neutral" size="sm">
          {d.env}
        </Badge>
      ),
    },
    {
      key: "status",
      header: "Build",
      align: "right",
      cell: (d) => (
        <StatusDot
          variant={d.status === "Success" ? "success" : "danger"}
          label={d.status}
        />
      ),
    },
  ];

  return (
    <StaggerGroup className="space-y-6 font-sans">
      {/* Infrastructure Hero */}
      <StaggerItem>
        <section className="relative overflow-hidden rounded-[18px] bg-surface-raised hero-mesh shadow-elevated p-5 sm:p-7">
          <div className="hero-grain" aria-hidden="true" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <StatusDot variant="brand" pulse label="DevOps & Infra" />
                <span className="text-neutral-300">·</span>
                <span className="text-neutral-600">
                  Cluster ap-south-1 · Uptime 99.8% · Avg Latency 46ms
                </span>
              </div>
              <h1 className="hero-title">IT Infrastructure &amp; Engineering Console</h1>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Systems Architect Desk monitoring CSE Nexus academic microservices, payment
                gateways, and CI/CD pipelines across campus nodes.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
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

          <div className="relative z-10 mt-5 pt-4 border-t border-border-subtle flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span className="overline-label">Cluster Health</span>
              <StatusDot variant="success" pulse label={`${operationalCount} Operational`} />
              {degradedCount > 0 && (
                <StatusDot variant="warning" label={`${degradedCount} Degraded`} />
              )}
              {maintenanceCount > 0 && (
                <StatusDot variant="neutral" label={`${maintenanceCount} Maintenance`} />
              )}
            </div>
            <span className="font-mono text-[11px] text-neutral-500">
              Host: t3.xlarge · {auditLogs.length} audit events
            </span>
          </div>
        </section>
      </StaggerItem>

      {/* Bento Telemetry + Active Incident Queue */}
      <StaggerItem>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Host Resources + Compact Metrics */}
          <div className="lg:col-span-5 space-y-4 flex flex-col">
            <div className="grid grid-cols-2 gap-3">
              <StatCard
                variant="compact"
                label="Monitored Services"
                value={<CountUpNumber value={services.length} />}
                trend={{ label: `${operationalCount} online`, tone: "success" }}
                icon={<Server className="w-4 h-4" strokeWidth={1.6} />}
              />
              <StatCard
                variant="compact"
                label="Open Incidents"
                value={<CountUpNumber value={openIncidents.length} />}
                trend={{ label: "1 high severity", tone: "warning" }}
                icon={<AlertTriangle className="w-4 h-4" strokeWidth={1.6} />}
              />
            </div>

            <div className="bento-card bg-surface p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-neutral-900">Instance resources</h2>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    Node telemetry · t3.xlarge (ap-south-1)
                  </p>
                </div>
                <StatusDot variant="success" pulse label="Live" />
              </div>

              <div className="space-y-3.5">
                {systemMetrics.map((m) => {
                  const Icon = m.icon;
                  const pct =
                    m.label === "Network I/O" ? Math.min((m.value / 200) * 100, 100) : m.value;
                  return (
                    <div key={m.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-neutral-700 flex items-center gap-1.5">
                          <Icon strokeWidth={1.6} className="w-3.5 h-3.5 text-neutral-400" />
                          {m.label}
                        </span>
                        <span className="font-mono font-semibold text-neutral-900 tabular-nums">
                          {m.value}
                          {m.unit}
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-neutral-100 overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-brand-600"
                          initial={prefersReduced ? false : { width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.55, ease: MOTION_EASINGS.easeOut }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Active Incident Queue + Secondary Telemetry */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <StatCard
                variant="compact"
                label="Recent Deployments"
                value={<CountUpNumber value={recentDeployments.length} />}
                trend={{ label: "4 succeeded, 1 failed", tone: "neutral" }}
                icon={<GitBranch className="w-4 h-4" strokeWidth={1.6} />}
              />
              <StatCard
                variant="compact"
                label="Audit Trail"
                value={<CountUpNumber value={auditLogs.length} suffix=" Events" />}
                trend={{ label: "Immutable active", tone: "brand" }}
                icon={<Activity className="w-4 h-4" strokeWidth={1.6} />}
              />
            </div>

            <div className="rounded-[14px] bg-surface shadow-card overflow-hidden flex-1 flex flex-col">
              <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-neutral-900">Active incident queue</h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Production telemetry &amp; service alerts
                  </p>
                </div>
                <StatusDot variant="warning" label={`${openIncidents.length} unresolved`} />
              </div>

              <div className="divide-y divide-border-subtle flex-1">
                {openIncidents.map((inc) => (
                  <div
                    key={inc.id}
                    className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-row-hover transition-colors"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-neutral-900">
                          {inc.id}
                        </span>
                        <StatusDot
                          variant={
                            inc.severity === "High"
                              ? "danger"
                              : inc.severity === "Medium"
                                ? "warning"
                                : "info"
                          }
                          label={inc.severity}
                        />
                      </div>
                      <h3 className="text-xs font-medium text-neutral-900">{inc.title}</h3>
                      <p className="text-[11px] text-neutral-500">
                        {inc.service} · Opened {inc.opened} · Assignee{" "}
                        <span className="font-medium text-neutral-700">{inc.assignee}</span>
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      size="xs"
                      className="shrink-0 self-start sm:self-center"
                      onClick={() => setActiveIncident(inc)}
                    >
                      View Runbook
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </StaggerItem>

      {/* Microservices & CI/CD Pipeline Table */}
      <StaggerItem>
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="section-title">Microservices &amp; CI/CD pipeline</h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                Service health endpoints and deployment history
              </p>
            </div>
            <Tabs
              items={[
                { id: "services", label: "Services", count: services.length },
                { id: "deployments", label: "Deployments", count: recentDeployments.length },
              ]}
              activeId={selectedTab}
              onChange={setSelectedTab}
              layoutId="it-infra-tabs"
            />
          </div>

          {selectedTab === "services" ? (
            <DataTable
              data={services}
              columns={serviceColumns}
              keyExtractor={(s) => s.name}
              enableDensityToggle={false}
              enableColumnToggle={false}
            />
          ) : (
            <DataTable
              data={recentDeployments}
              columns={deploymentColumns}
              keyExtractor={(d) => d.id}
              enableDensityToggle={false}
              enableColumnToggle={false}
            />
          )}
        </div>
      </StaggerItem>

      {/* Runbook Drawer */}
      <Drawer
        isOpen={Boolean(activeIncident)}
        onClose={() => setActiveIncident(null)}
        title={activeIncident ? `${activeIncident.id} Runbook` : "Runbook"}
        subtitle={
          activeIncident
            ? `${activeIncident.service} · Assigned to ${activeIncident.assignee}`
            : undefined
        }
      >
        {activeIncident && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-[10px] bg-surface-subtle border border-border-subtle space-y-1">
              <StatusDot
                variant={
                  activeIncident.severity === "High"
                    ? "danger"
                    : activeIncident.severity === "Medium"
                      ? "warning"
                      : "info"
                }
                label={`${activeIncident.severity} Severity`}
              />
              <p className="text-sm font-medium text-neutral-900 mt-1">{activeIncident.title}</p>
            </div>
            <div>
              <h4 className="overline-label mb-2">Remediation Checklist</h4>
              <ol className="space-y-2.5 text-xs text-neutral-700 list-decimal pl-4 leading-relaxed">
                {activeIncident.runbook.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </Drawer>
    </StaggerGroup>
  );
}
