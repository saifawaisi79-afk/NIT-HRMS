"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Database,
  Shield,
  Users,
  Lock,
  Activity,
  Building2,
  ScrollText,
  Settings,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StatusDot } from "@/components/ui/StatusDot";
import { StatCard } from "@/components/ui/StatCard";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { CardSkeleton } from "@/components/ui/SkeletonLoader";
import { StaggerGroup, StaggerItem, CountUpNumber } from "@/components/ui/Motion";

interface HealthPayload {
  dbStatus: string;
  dbLatencyMs: number;
  users: {
    total: number;
    active: number;
    inactive: number;
    locked: number;
    hods: number;
    faculty: number;
    students: number;
  };
  sessions: { active: number };
  security24h: { failedLogins: number; permissionDenials: number };
  masters: { departments: number; sections: number };
  recentAudit: Array<{
    id: string;
    actorLoginId: string | null;
    actorRole: string | null;
    action: string;
    module: string;
    summary: string;
    ipAddress: string | null;
    createdAt: string;
  }>;
}

export default function ITDashboard() {
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/system/health", { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.error || "Could not load system health metrics.");
        return;
      }
      setHealth(json.data);
    } catch {
      setError("Network error contacting system health endpoint.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadHealth();
  }, []);

  type AuditEntry = HealthPayload["recentAudit"][number];
  const auditCols: DataTableColumn<AuditEntry>[] = [
    {
      key: "createdAt",
      header: "Timestamp",
      cell: (a) => (
        <span className="font-mono text-[11px] text-neutral-500 whitespace-nowrap">
          {new Date(a.createdAt).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "actor",
      header: "Actor",
      cell: (a) => (
        <div>
          <span className="font-mono text-xs text-neutral-900">{a.actorLoginId || "System"}</span>
          {a.actorRole && <span className="text-[11px] text-neutral-500 ml-1.5">({a.actorRole})</span>}
        </div>
      ),
    },
    {
      key: "action",
      header: "Event",
      cell: (a) => <Badge variant="neutral" size="sm">{a.action}</Badge>,
    },
    {
      key: "summary",
      header: "Summary",
      cell: (a) => <span className="text-neutral-800">{a.summary}</span>,
    },
    {
      key: "ipAddress",
      header: "IP",
      align: "right",
      cell: (a) => <span className="font-mono text-[11px] text-neutral-400">{a.ipAddress || "-"}</span>,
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
                <StatusDot variant="success" pulse label="IT Infrastructure & Security Console" />
                <span className="text-neutral-300">·</span>
                <span className="font-mono text-neutral-600">
                  MongoDB Atlas Telemetry
                </span>
              </div>
              <h1 className="hero-title">Platform Health &amp; Security Monitor</h1>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Live database connectivity, active HTTP-only sessions, account lockouts, and immutable
                authentication/RBAC audit logs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link href="/audit-logs">
                <Button variant="primary" size="sm" icon={ScrollText}>
                  Full Audit Trail
                </Button>
              </Link>
              <Link href="/settings">
                <Button variant="secondary" size="sm" icon={Settings}>
                  System Config
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </StaggerItem>

      {loading ? (
        <StaggerItem className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </StaggerItem>
      ) : error ? (
        <StaggerItem>
          <ErrorState title="Telemetry Unavailable" message={error} onRetry={loadHealth} />
        </StaggerItem>
      ) : health ? (
        <>
          <StaggerItem className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              variant="compact"
              label="MongoDB Atlas Ping"
              value={<CountUpNumber value={health.dbLatencyMs} suffix=" ms" />}
              trend={{ label: health.dbStatus, tone: "success" }}
              icon={<Database className="w-4 h-4" strokeWidth={1.6} />}
            />
            <StatCard
              variant="compact"
              label="Active Accounts"
              value={<CountUpNumber value={health.users.active} />}
              trend={{
                label: `${health.users.total} total (${health.users.inactive} inactive)`,
                tone: "neutral",
              }}
              icon={<Users className="w-4 h-4" strokeWidth={1.6} />}
            />
            <StatCard
              variant="compact"
              label="Active Sessions"
              value={<CountUpNumber value={health.sessions.active} />}
              trend={{
                label: `${health.users.locked} locked accounts`,
                tone: health.users.locked > 0 ? "warning" : "success",
              }}
              icon={<Activity className="w-4 h-4" strokeWidth={1.6} />}
            />
            <StatCard
              variant="compact"
              label="24h Security Alerts"
              value={
                <CountUpNumber
                  value={health.security24h.failedLogins + health.security24h.permissionDenials}
                />
              }
              trend={{
                label: `${health.security24h.failedLogins} failed logins · ${health.security24h.permissionDenials} denied`,
                tone:
                  health.security24h.permissionDenials > 0 || health.security24h.failedLogins > 5
                    ? "warning"
                    : "neutral",
              }}
              icon={<Shield className="w-4 h-4" strokeWidth={1.6} />}
            />
          </StaggerItem>

          <StaggerItem className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bento-card p-5 bg-surface space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-neutral-900">
                <Building2 className="w-4 h-4 text-brand-700" />
                <span>Institutional Structure</span>
              </div>
              <p className="text-xs text-neutral-600 tabular-nums">
                {health.masters.departments} Department(s) · {health.masters.sections} Section(s)
              </p>
            </div>
            <div className="bento-card p-5 bg-surface space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-neutral-900">
                <Users className="w-4 h-4 text-brand-700" />
                <span>Provisioned Roles</span>
              </div>
              <p className="text-xs text-neutral-600 tabular-nums">
                {health.users.hods} HODs · {health.users.faculty} Faculty · {health.users.students} Students
              </p>
            </div>
            <div className="bento-card p-5 bg-surface space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-neutral-900">
                <Lock className="w-4 h-4 text-brand-700" />
                <span>Onboarding Scope</span>
              </div>
              <p className="text-xs text-neutral-600">
                IT Console has read-only directory &amp; security audit visibility.
              </p>
            </div>
          </StaggerItem>

          <StaggerItem className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="section-title">Latest Security &amp; System Events</h2>
                <p className="text-xs text-neutral-500 mt-0.5">Real-time database audit stream</p>
              </div>
              <Link href="/audit-logs" className="text-xs font-medium text-brand-700 hover:underline">
                View Complete Trail →
              </Link>
            </div>

            {health.recentAudit.length === 0 ? (
              <div className="bento-card p-6 bg-surface">
                <EmptyState
                  title="No security events yet"
                  description="Sign-ins, credential creations, resets, and access denials will appear here."
                />
              </div>
            ) : (
              <DataTable
                data={health.recentAudit}
                columns={auditCols}
                keyExtractor={(a) => a.id}
                defaultPageSize={8}
                enableDensityToggle={false}
                enableColumnToggle={false}
              />
            )}
          </StaggerItem>
        </>
      ) : null}
    </StaggerGroup>
  );
}
