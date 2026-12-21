"use client";

import React, { useMemo, useState } from "react";
import { Download, Plus, Minus } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { StatCard } from "@/components/ui/StatCard";
import { Tabs } from "@/components/ui/Tabs";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { StaggerGroup, StaggerItem, CountUpNumber } from "@/components/ui/Motion";

export default function WorkloadPage() {
  const { workload, updateWorkload, showToast } = useDepartment();
  const [filterStatus, setFilterStatus] = useState<string>("All");

  type WorkloadRow = (typeof workload)[number];

  const filteredWorkload = useMemo(() => {
    if (filterStatus === "All") return workload;
    return workload.filter((w) => w.status === filterStatus);
  }, [workload, filterStatus]);

  const totalTeachingHours = workload.reduce((acc, w) => acc + w.weeklyHours, 0);
  const avgHours = workload.length > 0 ? (totalTeachingHours / workload.length).toFixed(1) : "0.0";
  const overloadedCount = workload.filter((w) => w.status === "Overloaded").length;

  const columns: DataTableColumn<WorkloadRow>[] = [
    {
      key: "facultyName",
      header: "Faculty Member",
      sortable: true,
      sortValue: (w) => w.facultyName,
      cell: (w) => <span className="font-medium text-neutral-900">{w.facultyName}</span>,
    },
    {
      key: "empId",
      header: "Emp ID",
      cell: (w) => <span className="font-mono text-neutral-600">{w.empId}</span>,
    },
    {
      key: "designation",
      header: "Designation",
      cell: (w) => <span className="text-neutral-600">{w.designation}</span>,
    },
    {
      key: "subjects",
      header: "Assigned Subjects",
      cell: (w) => <span className="text-neutral-700">{w.subjects.join(", ")}</span>,
    },
    {
      key: "sections",
      header: "Sections",
      cell: (w) => <span className="text-neutral-600">{w.sections.join(", ")}</span>,
    },
    {
      key: "weeklyHours",
      header: "Weekly Hours",
      align: "right",
      sortable: true,
      sortValue: (w) => w.weeklyHours,
      cell: (w) => (
        <span className="font-mono font-semibold text-neutral-900 tabular-nums">
          {w.weeklyHours} hrs
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (w) => (
        <StatusDot
          variant={
            w.status === "Overloaded"
              ? "danger"
              : w.status === "Underloaded"
                ? "warning"
                : "success"
          }
          label={w.status}
        />
      ),
    },
    {
      key: "adjust",
      header: "Adjust Hours",
      align: "right",
      cell: (w) => (
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => updateWorkload(w.id, -1)}
            className="w-8 h-8 rounded-[6px] border border-neutral-300 bg-surface hover:bg-surface-subtle flex items-center justify-center text-neutral-700 transition-all duration-150 active:scale-95 focus-ring"
            title="Decrease hours"
            aria-label={`Decrease workload hours for ${w.facultyName}`}
          >
            <Minus className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => updateWorkload(w.id, 1)}
            className="w-8 h-8 rounded-[6px] bg-brand-700 hover:bg-brand-800 text-white flex items-center justify-center transition-all duration-150 active:scale-95 focus-ring"
            title="Increase hours"
            aria-label={`Increase workload hours for ${w.facultyName}`}
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Operations" }, { label: "Faculty Teaching Workload" }]}
          title="Faculty Teaching Workload & Hours"
          subtitle="Weekly teaching hours, course distribution, and AICTE compliance norms (16 hrs/week baseline)."
          meta={<Badge variant="brand">Academic Dean &amp; HOD</Badge>}
          actions={
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                showToast("Workload Exported", "Faculty workload audit matrix downloaded.")
              }
              icon={Download}
            >
              Export Workload Audit
            </Button>
          }
        />
      </StaggerItem>

      <StaggerItem>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            variant="compact"
            label="Total Teaching Hours"
            value={<CountUpNumber value={totalTeachingHours} suffix=" hrs" />}
            trend={{ label: "Across department cadre", tone: "neutral" }}
          />
          <StatCard
            variant="compact"
            label="Avg Faculty Load"
            value={<CountUpNumber value={Number(avgHours)} decimals={1} suffix=" hrs" />}
            trend={{ label: "Within AICTE 16h guideline", tone: "success" }}
          />
          <StatCard
            variant="compact"
            label="Overloaded Faculty"
            value={<CountUpNumber value={overloadedCount} />}
            trend={{ label: "Exceeds 18h threshold", tone: overloadedCount > 0 ? "danger" : "success" }}
          />
          <StatCard
            variant="compact"
            label="Balanced Load Ratio"
            value="80%"
            trend={{ label: "Optimal allocation", tone: "brand" }}
          />
        </div>
      </StaggerItem>

      <StaggerItem className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="section-title">Faculty allocation ledger</h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Weekly instructional hours per course assignment
            </p>
          </div>
          <Tabs
            items={[
              { id: "All", label: "All", count: workload.length },
              {
                id: "Balanced",
                label: "Balanced",
                count: workload.filter((w) => w.status === "Balanced").length,
              },
              {
                id: "Overloaded",
                label: "Overloaded",
                count: overloadedCount,
              },
              {
                id: "Underloaded",
                label: "Underloaded",
                count: workload.filter((w) => w.status === "Underloaded").length,
              },
            ]}
            activeId={filterStatus}
            onChange={setFilterStatus}
            layoutId="workload-status-tabs"
          />
        </div>

        <DataTable
          data={filteredWorkload}
          columns={columns}
          keyExtractor={(w) => w.id}
        />
      </StaggerItem>
    </StaggerGroup>
  );
}
