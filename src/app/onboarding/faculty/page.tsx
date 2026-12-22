"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FileSpreadsheet, Plus, UserPlus } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { FormField } from "@/components/ui/FormField";
import { ErrorState } from "@/components/ui/ErrorState";
import { TableSkeleton } from "@/components/ui/SkeletonLoader";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";
import { ManagedUsersTable, ManagedUserRow } from "@/components/onboarding/ManagedUsersTable";
import { CredentialSlipModal, CredentialSlipItem } from "@/components/onboarding/CredentialSlipModal";
import { BulkCsvModal } from "@/components/onboarding/BulkCsvModal";

interface SectionOption {
  id: string;
  name: string;
  semester: number;
}

export default function OnboardFacultyPage() {
  const { authScope, showToast } = useDepartment();
  const [users, setUsers] = useState<ManagedUserRow[]>([]);
  const [sections, setSections] = useState<SectionOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [singleOpen, setSingleOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [slipCreds, setSlipCreds] = useState<CredentialSlipItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [emailEnabled, setEmailEnabled] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    designation: "Assistant Professor",
    qualification: "M.Tech, Ph.D",
    specialization: "",
    officeRoom: "",
    joiningDate: new Date().toISOString().slice(0, 10),
    sectionIds: [] as string[],
    sendEmail: false,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [facRes, secRes, setRes] = await Promise.all([
        fetch("/api/onboarding/faculty", { cache: "no-store" }),
        fetch("/api/masters/sections", { cache: "no-store" }),
        fetch("/api/settings", { cache: "no-store" }),
      ]);
      const [facJson, secJson, setJson] = await Promise.all([
        facRes.json().catch(() => null),
        secRes.json().catch(() => null),
        setRes.json().catch(() => null),
      ]);

      if (!facRes.ok || !facJson?.success) {
        setError(facJson?.error || "Could not load department faculty.");
        return;
      }

      const rows: ManagedUserRow[] = (facJson.data || []).map((u: {
        id: string;
        loginId: string;
        name: string;
        email: string;
        phone: string | null;
        status: string;
        mustChangePassword: boolean;
        lastLoginAt: string | null;
        facultyProfile?: {
          designation: string;
          qualification: string;
          officeRoom?: string | null;
          sectionAssignments: Array<{ section: { name: string; semester: number } }>;
        };
      }) => ({
        id: u.id,
        loginId: u.loginId,
        name: u.name,
        email: u.email,
        phone: u.phone,
        status: u.status,
        mustChangePassword: u.mustChangePassword,
        lastLoginAt: u.lastLoginAt,
        scopeLabel: u.facultyProfile?.sectionAssignments?.length
          ? u.facultyProfile.sectionAssignments
              .map((sa) => `Sem ${sa.section.semester} ${sa.section.name}`)
              .join(", ")
          : u.facultyProfile?.designation || "Unassigned sections",
        officeRoom: u.facultyProfile?.officeRoom || "",
      }));

      setUsers(rows);
      setSections(secJson?.data || []);
      setEmailEnabled(Boolean(setJson?.data?.emailEnabled && setJson?.data?.smtpConfigured));
    } catch {
      setError("Network error loading faculty onboarding list.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const toggleSection = (secId: string) => {
    setForm((prev) => ({
      ...prev,
      sectionIds: prev.sectionIds.includes(secId)
        ? prev.sectionIds.filter((s) => s !== secId)
        : [...prev.sectionIds, secId],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/onboarding/faculty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        showToast("Onboarding Failed", json?.error || "Could not onboard faculty.", "error");
        return;
      }

      setSingleOpen(false);
      setForm({
        name: "",
        email: "",
        phone: "",
        designation: "Assistant Professor",
        qualification: "M.Tech, Ph.D",
        specialization: "",
        officeRoom: "",
        joiningDate: new Date().toISOString().slice(0, 10),
        sectionIds: [],
        sendEmail: false,
      });
      setSlipCreds([json.data]);
      await loadData();
    } catch {
      showToast("Network Error", "Failed to onboard faculty member.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StaggerGroup className="space-y-6 font-sans">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Department" }, { label: "Onboard Faculty" }]}
          title="Department Faculty Onboarding"
          subtitle={`Provision teaching accounts locked to ${authScope?.departmentName || "your department"} and assign class sections.`}
          meta={<Badge variant="brand">HOD Scope · {authScope?.departmentCode || "Dept"}</Badge>}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" icon={FileSpreadsheet} onClick={() => setBulkOpen(true)}>
                Bulk Import CSV
              </Button>
              <Button variant="primary" size="sm" icon={Plus} onClick={() => setSingleOpen(true)}>
                Onboard Faculty
              </Button>
            </div>
          }
        />
      </StaggerItem>

      <StaggerItem>
        {loading ? (
          <TableSkeleton rows={5} columns={5} />
        ) : error ? (
          <ErrorState title="Faculty Onboarding Error" message={error} onRetry={loadData} />
        ) : (
          <ManagedUsersTable
            roleLabel="Faculty"
            users={users}
            onRefresh={loadData}
            onCredentialsGenerated={(c) => setSlipCreds([c])}
          />
        )}
      </StaggerItem>

      <Modal
        isOpen={singleOpen}
        onClose={() => setSingleOpen(false)}
        title="Onboard Department Faculty"
        description={`Department is automatically locked to ${authScope?.departmentName || "your department"}.`}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div className="p-2.5 rounded-[8px] bg-surface-subtle border border-border-subtle text-xs flex items-center justify-between">
            <span className="text-neutral-500">Department Scope (Locked)</span>
            <span className="font-mono font-semibold text-brand-700">
              {authScope?.departmentCode} — {authScope?.departmentName}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField label="Full Name" required>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              />
            </FormField>
            <FormField label="Official Email" required>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <FormField label="Phone Number" required hint="10 digits">
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface font-mono"
              />
            </FormField>
            <FormField label="Designation" required>
              <select
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              >
                <option value="Professor">Professor</option>
                <option value="Associate Professor">Associate Professor</option>
                <option value="Assistant Professor">Assistant Professor</option>
                <option value="Guest Faculty">Guest Faculty</option>
              </select>
            </FormField>
            <FormField label="Joining Date" required>
              <input
                type="date"
                required
                value={form.joiningDate}
                onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <FormField label="Qualification" required>
              <input
                type="text"
                required
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              />
            </FormField>
            <FormField label="Specialization">
              <input
                type="text"
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              />
            </FormField>
            <FormField label="Office Room">
              <input
                type="text"
                value={form.officeRoom}
                onChange={(e) => setForm({ ...form, officeRoom: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              />
            </FormField>
          </div>

          {sections.length > 0 && (
            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-600">
                Assign Sections (Optional — authorizes student onboarding)
              </span>
              <div className="flex flex-wrap gap-2">
                {sections.map((s) => {
                  const selected = form.sectionIds.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleSection(s.id)}
                      className={`px-2.5 py-1 rounded-[6px] border text-xs font-mono transition-colors ${
                        selected
                          ? "bg-brand-50 border-brand-600 text-brand-800 font-semibold"
                          : "bg-surface border-neutral-300 text-neutral-600 hover:bg-surface-subtle"
                      }`}
                    >
                      Sem {s.semester} · {s.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {emailEnabled && (
            <label className="flex items-center gap-2 text-xs text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.sendEmail}
                onChange={(e) => setForm({ ...form, sendEmail: e.target.checked })}
                className="w-4 h-4 accent-brand-700"
              />
              <span>Email temporary credentials upon creation</span>
            </label>
          )}

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setSingleOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={submitting} icon={UserPlus}>
              {submitting ? "Generating Credentials..." : "Create Faculty Account"}
            </Button>
          </div>
        </form>
      </Modal>

      <BulkCsvModal
        isOpen={bulkOpen}
        onClose={() => setBulkOpen(false)}
        targetRole="FACULTY"
        onCommitted={(creds) => {
          setSlipCreds(creds);
          void loadData();
        }}
      />

      <CredentialSlipModal
        isOpen={slipCreds.length > 0}
        credentials={slipCreds}
        onClose={() => setSlipCreds([])}
      />
    </StaggerGroup>
  );
}
