"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Layers, Plus, UserPlus, X } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { FormField } from "@/components/ui/FormField";
import { ErrorState } from "@/components/ui/ErrorState";
import { TableSkeleton } from "@/components/ui/SkeletonLoader";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";

interface SectionRow {
  id: string;
  name: string;
  semester: number;
  capacity: number | null;
  department: { id: string; code: string; name: string };
  academicYear: { id: string; label: string; isCurrent: boolean };
  facultyAssignments: Array<{
    faculty: { id: string; employeeId: string; name: string; designation: string };
  }>;
  _count: { students: number };
}

interface DeptOption {
  id: string;
  code: string;
  name: string;
}

interface YearOption {
  id: string;
  label: string;
  isCurrent: boolean;
}

interface FacultyOption {
  id: string;
  employeeId: string;
  name: string;
  department: string;
}

export default function SectionsMasterPage() {
  const { authUser, authScope, showToast } = useDepartment();
  const [sections, setSections] = useState<SectionRow[]>([]);
  const [departments, setDepartments] = useState<DeptOption[]>([]);
  const [years, setYears] = useState<YearOption[]>([]);
  const [facultyList, setFacultyList] = useState<FacultyOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "V-A",
    semester: 5,
    departmentId: "",
    academicYearId: "",
    capacity: 60,
  });

  const [assignTarget, setAssignTarget] = useState<SectionRow | null>(null);
  const [selectedFacultyId, setSelectedFacultyId] = useState("");
  const [assigning, setAssigning] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [secRes, deptRes, yrRes, facRes] = await Promise.all([
        fetch("/api/masters/sections", { cache: "no-store" }),
        fetch("/api/masters/departments", { cache: "no-store" }),
        fetch("/api/masters/academic-years", { cache: "no-store" }),
        fetch("/api/faculty", { cache: "no-store" }),
      ]);
      const [secJson, deptJson, yrJson, facJson] = await Promise.all([
        secRes.json().catch(() => null),
        deptRes.json().catch(() => null),
        yrRes.json().catch(() => null),
        facRes.json().catch(() => null),
      ]);
      if (!secRes.ok || !secJson?.success) {
        setError(secJson?.error || "Could not load sections.");
        return;
      }
      setSections(secJson.data || []);
      const depts: DeptOption[] = deptJson?.data || [];
      const yrs: YearOption[] = yrJson?.data || [];
      setDepartments(depts);
      setYears(yrs);
      setFacultyList(facJson?.data || []);

      setForm((prev) => ({
        ...prev,
        departmentId: prev.departmentId || authScope?.departmentId || depts[0]?.id || "",
        academicYearId:
          prev.academicYearId || yrs.find((y) => y.isCurrent)?.id || yrs[0]?.id || "",
      }));
    } catch {
      setError("Network error loading section configuration.");
    } finally {
      setLoading(false);
    }
  }, [authScope?.departmentId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreateSection = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/masters/sections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        showToast("Create Failed", json?.error || "Could not create section.", "error");
        return;
      }
      setCreateOpen(false);
      showToast("Section Created", `Created section ${form.name} (Semester ${form.semester}).`);
      await loadData();
    } catch {
      showToast("Error", "Network error creating section.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTarget || !selectedFacultyId) return;
    setAssigning(true);
    try {
      const res = await fetch(`/api/masters/sections/${assignTarget.id}/assignments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ facultyId: selectedFacultyId }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        showToast("Assignment Failed", json?.error || "Could not assign faculty.", "error");
        return;
      }
      setAssignTarget(null);
      setSelectedFacultyId("");
      showToast("Faculty Assigned", "Faculty member can now onboard students into this section.");
      await loadData();
    } catch {
      showToast("Error", "Network error assigning faculty.", "error");
    } finally {
      setAssigning(false);
    }
  };

  const handleRemoveAssignment = async (sectionId: string, facultyId: string) => {
    try {
      const res = await fetch(
        `/api/masters/sections/${sectionId}/assignments?facultyId=${encodeURIComponent(facultyId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        showToast("Error", "Could not remove assignment.", "error");
        return;
      }
      showToast("Assignment Removed", "Faculty unassigned from section.", "info");
      await loadData();
    } catch {
      showToast("Error", "Network error removing assignment.", "error");
    }
  };

  const columns: DataTableColumn<SectionRow>[] = [
    {
      key: "section",
      header: "Section",
      cell: (s) => (
        <div>
          <span className="font-mono font-semibold text-neutral-900">
            {s.department.code} · Sem {s.semester} · {s.name}
          </span>
          <p className="text-[11px] text-neutral-500">{s.academicYear.label}</p>
        </div>
      ),
    },
    {
      key: "faculty",
      header: "Assigned Faculty (Can Onboard Students)",
      cell: (s) => (
        <div className="flex flex-wrap items-center gap-1.5">
          {s.facultyAssignments.length === 0 ? (
            <span className="text-xs text-neutral-400">No faculty assigned</span>
          ) : (
            s.facultyAssignments.map((a) => (
              <span
                key={a.faculty.id}
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[6px] bg-brand-50 border border-brand-200 text-[11px] text-brand-800"
              >
                <span className="font-medium">{a.faculty.name}</span>
                <span className="font-mono text-[10px] opacity-75">{a.faculty.employeeId}</span>
                <button
                  type="button"
                  aria-label={`Remove ${a.faculty.name}`}
                  onClick={() => void handleRemoveAssignment(s.id, a.faculty.id)}
                  className="hover:text-danger"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))
          )}
        </div>
      ),
    },
    {
      key: "students",
      header: "Students",
      align: "right",
      cell: (s) => (
        <span className="font-mono text-xs text-neutral-700 tabular-nums">
          {s._count.students}
          {s.capacity ? ` / ${s.capacity}` : ""}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      cell: (s) => (
        <Button
          variant="secondary"
          size="xs"
          icon={UserPlus}
          onClick={() => {
            setAssignTarget(s);
            setSelectedFacultyId("");
          }}
        >
          Assign Faculty
        </Button>
      ),
    },
  ];

  const matchingDeptFaculty = assignTarget
    ? facultyList.filter((f) => f.department === assignTarget.department.name)
    : [];

  return (
    <StaggerGroup className="space-y-6 font-sans">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Masters" }, { label: "Sections & Faculty Assignments" }]}
          title="Sections & Class Allocations"
          subtitle="Define semester sections and assign Faculty advisors authorized to onboard and manage each section's students."
          meta={<Badge variant="brand">{sections.length} Sections</Badge>}
          actions={
            <Button variant="primary" size="sm" icon={Plus} onClick={() => setCreateOpen(true)}>
              Create Section
            </Button>
          }
        />
      </StaggerItem>

      <StaggerItem>
        {loading ? (
          <TableSkeleton rows={4} columns={4} />
        ) : error ? (
          <ErrorState title="Sections Error" message={error} onRetry={loadData} />
        ) : (
          <DataTable
            data={sections}
            columns={columns}
            keyExtractor={(s) => s.id}
            emptyTitle="No sections defined yet"
            emptyDescription="Create a section (e.g. V-A) and assign Faculty before Student onboarding."
            emptyActionLabel="Create Section"
            onEmptyAction={() => setCreateOpen(true)}
          />
        )}
      </StaggerItem>

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Section"
        size="md"
      >
        <form onSubmit={handleCreateSection} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Department" required>
              <select
                required
                disabled={authUser?.activeRole === "HOD"}
                value={form.departmentId}
                onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface disabled:opacity-70"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} — {d.name}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Academic Year" required>
              <select
                required
                value={form.academicYearId}
                onChange={(e) => setForm({ ...form, academicYearId: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              >
                {years.map((y) => (
                  <option key={y.id} value={y.id}>
                    {y.label} {y.isCurrent ? "(Current)" : ""}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <FormField label="Section Name" required hint="e.g. V-A">
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              />
            </FormField>
            <FormField label="Semester" required>
              <select
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <option key={n} value={n}>
                    Semester {n}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Capacity">
              <input
                type="number"
                min={1}
                max={300}
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface font-mono"
              />
            </FormField>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={submitting} icon={Layers}>
              {submitting ? "Creating..." : "Create Section"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        title={
          assignTarget
            ? `Assign Faculty to ${assignTarget.department.code} Sem ${assignTarget.semester} ${assignTarget.name}`
            : "Assign Faculty"
        }
        size="md"
      >
        <form onSubmit={handleAssignFaculty} className="space-y-4 text-xs">
          {matchingDeptFaculty.length === 0 ? (
            <p className="text-neutral-600">
              No active Faculty onboarded in {assignTarget?.department.name}. The department HOD must onboard Faculty first.
            </p>
          ) : (
            <FormField label="Select Department Faculty" required>
              <select
                required
                value={selectedFacultyId}
                onChange={(e) => setSelectedFacultyId(e.target.value)}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              >
                <option value="">Choose faculty member...</option>
                {matchingDeptFaculty.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.employeeId})
                  </option>
                ))}
              </select>
            </FormField>
          )}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setAssignTarget(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={assigning}
              disabled={matchingDeptFaculty.length === 0 || !selectedFacultyId}
            >
              {assigning ? "Assigning..." : "Assign Faculty"}
            </Button>
          </div>
        </form>
      </Modal>
    </StaggerGroup>
  );
}
