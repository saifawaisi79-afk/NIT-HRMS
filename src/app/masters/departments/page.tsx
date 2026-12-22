"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Building2, Plus, ShieldPlus } from "lucide-react";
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

interface DepartmentRow {
  id: string;
  code: string;
  name: string;
  building: string | null;
  phone: string | null;
  isActive: boolean;
  hodProfiles: Array<{
    user: { id: string; loginId: string; name: string; email: string; status: string };
  }>;
  _count: {
    facultyMembers: number;
    students: number;
    sections: number;
  };
}

export default function DepartmentsMasterPage() {
  const { showToast, refreshWorkspace } = useDepartment();
  const [departments, setDepartments] = useState<DepartmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({ code: "", name: "", building: "", phone: "" });

  const loadDepartments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/masters/departments", { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.error || "Could not load departments.");
        return;
      }
      setDepartments(json.data || []);
    } catch {
      setError("Network error loading departments.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDepartments();
  }, [loadDepartments]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/masters/departments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        showToast("Create Failed", json?.error || "Unable to create department.", "error");
        return;
      }
      setModalOpen(false);
      setForm({ code: "", name: "", building: "", phone: "" });
      showToast("Department Created", `${json.data.code} — ${json.data.name} added.`);
      await Promise.all([loadDepartments(), refreshWorkspace()]);
    } catch {
      showToast("Network Error", "Could not create department.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (dept: DepartmentRow) => {
    try {
      const res = await fetch("/api/masters/departments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: dept.id, isActive: !dept.isActive }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        showToast("Action Blocked", json?.error || "Could not update department status.", "error");
        return;
      }
      showToast("Department Updated", `${dept.code} is now ${!dept.isActive ? "Active" : "Inactive"}.`);
      await loadDepartments();
    } catch {
      showToast("Network Error", "Could not update department.", "error");
    }
  };

  const columns: DataTableColumn<DepartmentRow>[] = [
    {
      key: "code",
      header: "Code",
      sortable: true,
      sortValue: (d) => d.code,
      cell: (d) => <span className="font-mono font-semibold text-neutral-900">{d.code}</span>,
    },
    {
      key: "name",
      header: "Department Name",
      sortable: true,
      sortValue: (d) => d.name,
      cell: (d) => (
        <div>
          <p className="font-medium text-neutral-900">{d.name}</p>
          {d.building && <p className="text-[11px] text-neutral-500">{d.building}</p>}
        </div>
      ),
    },
    {
      key: "hod",
      header: "Assigned HOD",
      cell: (d) => {
        const hod = d.hodProfiles?.[0]?.user;
        if (!hod) {
          return (
            <Link href="/onboarding/hods" className="text-xs text-brand-700 font-medium hover:underline">
              + Assign HOD
            </Link>
          );
        }
        return (
          <div>
            <p className="font-medium text-neutral-900">{hod.name}</p>
            <p className="font-mono text-[10px] text-neutral-500">{hod.loginId}</p>
          </div>
        );
      },
    },
    {
      key: "counts",
      header: "Structure",
      align: "right",
      cell: (d) => (
        <span className="font-mono text-xs text-neutral-700 tabular-nums">
          {d._count.sections} sec · {d._count.facultyMembers} fac · {d._count.students} stu
        </span>
      ),
    },
    {
      key: "isActive",
      header: "Status",
      cell: (d) => (
        <StatusDot variant={d.isActive ? "success" : "danger"} label={d.isActive ? "Active" : "Inactive"} />
      ),
    },
    {
      key: "actions",
      header: "Action",
      align: "right",
      cell: (d) => (
        <Button variant="secondary" size="xs" onClick={() => void toggleStatus(d)}>
          {d.isActive ? "Deactivate" : "Reactivate"}
        </Button>
      ),
    },
  ];

  return (
    <StaggerGroup className="space-y-6 font-sans">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Administration" }, { label: "Departments Master" }]}
          title="Academic Departments"
          subtitle="Define institutional departments before appointing Heads of Department and structuring sections."
          meta={<Badge variant="brand">{departments.length} Departments</Badge>}
          actions={
            <div className="flex items-center gap-2">
              <Link href="/onboarding/hods">
                <Button variant="secondary" size="sm" icon={ShieldPlus}>
                  Onboard HODs
                </Button>
              </Link>
              <Button variant="primary" size="sm" icon={Plus} onClick={() => setModalOpen(true)}>
                Create Department
              </Button>
            </div>
          }
        />
      </StaggerItem>

      <StaggerItem>
        {loading ? (
          <TableSkeleton rows={4} columns={5} />
        ) : error ? (
          <ErrorState title="Departments Error" message={error} onRetry={loadDepartments} />
        ) : (
          <DataTable
            data={departments}
            columns={columns}
            keyExtractor={(d) => d.id}
            emptyTitle="No departments configured"
            emptyDescription="Create your first department (e.g. CSE) before onboarding an HOD."
            emptyActionLabel="Create Department"
            onEmptyAction={() => setModalOpen(true)}
          />
        )}
      </StaggerItem>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Department"
        description="Department codes are used automatically when generating HOD, Faculty, and Student Login IDs."
        size="md"
      >
        <form onSubmit={handleCreate} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <FormField label="Dept Code" required hint="2-8 letters, e.g. CSE">
              <input
                type="text"
                required
                maxLength={8}
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="CSE"
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] font-mono bg-surface"
              />
            </FormField>
            <div className="sm:col-span-2">
              <FormField label="Department Name" required>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Computer Science & Engineering"
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
                />
              </FormField>
            </div>
          </div>

          <FormField label="Building / Block">
            <input
              type="text"
              value={form.building}
              onChange={(e) => setForm({ ...form, building: e.target.value })}
              placeholder="Academic Block A, Floor 3"
              className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
            />
          </FormField>

          <FormField label="Department Office Phone">
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 80 0000 0000"
              className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface font-mono"
            />
          </FormField>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={submitting} icon={Building2}>
              {submitting ? "Creating..." : "Create Department"}
            </Button>
          </div>
        </form>
      </Modal>
    </StaggerGroup>
  );
}
