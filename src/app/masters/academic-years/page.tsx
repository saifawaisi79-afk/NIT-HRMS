"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CalendarRange, CheckCircle2, Plus } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { FormField } from "@/components/ui/FormField";
import { ErrorState } from "@/components/ui/ErrorState";
import { TableSkeleton } from "@/components/ui/SkeletonLoader";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";

interface AcademicYearRow {
  id: string;
  label: string;
  startDate: string;
  endDate: string;
  activeSemesterType: "ODD" | "EVEN";
  isCurrent: boolean;
  _count: { sections: number; students: number };
}

export default function AcademicYearsMasterPage() {
  const { showToast, refreshWorkspace } = useDepartment();
  const [years, setYears] = useState<AcademicYearRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    label: "2026-27",
    startDate: "2026-08-01",
    endDate: "2027-06-30",
    activeSemesterType: "ODD" as "ODD" | "EVEN",
    isCurrent: true,
  });

  const loadYears = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/masters/academic-years", { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.error || "Could not load academic years.");
        return;
      }
      setYears(json.data || []);
    } catch {
      setError("Network error loading academic years.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadYears();
  }, [loadYears]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/masters/academic-years", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        showToast("Create Failed", json?.error || "Unable to create academic year.", "error");
        return;
      }
      setModalOpen(false);
      showToast("Academic Year Added", `${json.data.label} saved.`);
      await Promise.all([loadYears(), refreshWorkspace()]);
    } catch {
      showToast("Network Error", "Could not save academic year.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const setCurrentYear = async (id: string, nextSemType?: "ODD" | "EVEN") => {
    try {
      const res = await fetch("/api/masters/academic-years", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          ...(nextSemType ? { activeSemesterType: nextSemType } : { isCurrent: true }),
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        showToast("Update Failed", json?.error || "Could not update academic year.", "error");
        return;
      }
      showToast("Academic Year Updated", "Active session updated.");
      await Promise.all([loadYears(), refreshWorkspace()]);
    } catch {
      showToast("Error", "Network error updating academic year.", "error");
    }
  };

  const columns: DataTableColumn<AcademicYearRow>[] = [
    {
      key: "label",
      header: "Academic Year",
      cell: (y) => <span className="font-mono font-semibold text-neutral-900">{y.label}</span>,
    },
    {
      key: "dates",
      header: "Duration",
      cell: (y) => (
        <span className="font-mono text-xs text-neutral-600 tabular-nums">
          {y.startDate} to {y.endDate}
        </span>
      ),
    },
    {
      key: "term",
      header: "Semester Cycle",
      cell: (y) => (
        <Badge variant="brand">{y.activeSemesterType === "ODD" ? "Odd Semester" : "Even Semester"}</Badge>
      ),
    },
    {
      key: "usage",
      header: "Sections & Students",
      align: "right",
      cell: (y) => (
        <span className="font-mono text-xs text-neutral-700 tabular-nums">
          {y._count.sections} sec · {y._count.students} stu
        </span>
      ),
    },
    {
      key: "isCurrent",
      header: "Session Status",
      cell: (y) => (
        <StatusDot variant={y.isCurrent ? "success" : "neutral"} label={y.isCurrent ? "Current" : "Inactive"} />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      cell: (y) => (
        <div className="flex items-center justify-end gap-1.5">
          {!y.isCurrent && (
            <Button
              variant="secondary"
              size="xs"
              icon={CheckCircle2}
              onClick={() => void setCurrentYear(y.id)}
            >
              Set Current
            </Button>
          )}
          <Button
            variant="ghost"
            size="xs"
            onClick={() => void setCurrentYear(y.id, y.activeSemesterType === "ODD" ? "EVEN" : "ODD")}
          >
            Toggle Odd/Even
          </Button>
        </div>
      ),
    },
  ];

  return (
    <StaggerGroup className="space-y-6 font-sans">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Administration" }, { label: "Academic Years Master" }]}
          title="Academic Years & Terms"
          subtitle="Manage academic sessions and active semester cycles used by Sections and Student admissions."
          meta={<Badge variant="brand">{years.length} Sessions</Badge>}
          actions={
            <Button variant="primary" size="sm" icon={Plus} onClick={() => setModalOpen(true)}>
              New Academic Year
            </Button>
          }
        />
      </StaggerItem>

      <StaggerItem>
        {loading ? (
          <TableSkeleton rows={3} columns={5} />
        ) : error ? (
          <ErrorState title="Academic Years Error" message={error} onRetry={loadYears} />
        ) : (
          <DataTable
            data={years}
            columns={columns}
            keyExtractor={(y) => y.id}
            emptyTitle="No academic years configured"
            emptyDescription="Add an academic session (e.g. 2026-27) before creating department sections."
            emptyActionLabel="New Academic Year"
            onEmptyAction={() => setModalOpen(true)}
          />
        )}
      </StaggerItem>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Academic Year"
        size="md"
      >
        <form onSubmit={handleCreate} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Session Label" required hint="Format: YYYY-YY">
              <input
                type="text"
                required
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="2026-27"
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] font-mono bg-surface"
              />
            </FormField>
            <FormField label="Semester Type" required>
              <select
                value={form.activeSemesterType}
                onChange={(e) =>
                  setForm({ ...form, activeSemesterType: e.target.value as "ODD" | "EVEN" })
                }
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              >
                <option value="ODD">Odd Semester (Sem 1, 3, 5, 7)</option>
                <option value="EVEN">Even Semester (Sem 2, 4, 6, 8)</option>
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Start Date" required>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              />
            </FormField>
            <FormField label="End Date" required>
              <input
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              />
            </FormField>
          </div>

          <label className="flex items-center gap-2 text-xs text-neutral-700 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.isCurrent}
              onChange={(e) => setForm({ ...form, isCurrent: e.target.checked })}
              className="w-4 h-4 accent-brand-700"
            />
            <span>Mark as the current active academic year</span>
          </label>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={submitting} icon={CalendarRange}>
              {submitting ? "Saving..." : "Create Academic Year"}
            </Button>
          </div>
        </form>
      </Modal>
    </StaggerGroup>
  );
}
