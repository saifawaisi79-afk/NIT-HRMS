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
import { InlineCallout } from "@/components/ui/InlineCallout";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";
import { ManagedUsersTable, ManagedUserRow } from "@/components/onboarding/ManagedUsersTable";
import { CredentialSlipModal, CredentialSlipItem } from "@/components/onboarding/CredentialSlipModal";
import { BulkCsvModal } from "@/components/onboarding/BulkCsvModal";

interface AssignedSectionOption {
  id: string;
  name: string;
  semester: number;
  department: { code: string; name: string };
}

export default function OnboardStudentsPage() {
  const { showToast } = useDepartment();
  const [users, setUsers] = useState<ManagedUserRow[]>([]);
  const [sections, setSections] = useState<AssignedSectionOption[]>([]);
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
    sectionId: "",
    dateOfBirth: "2005-01-15",
    guardianName: "",
    guardianPhone: "",
    admissionYear: new Date().getFullYear(),
    gender: "Unspecified" as "Male" | "Female" | "Other" | "Unspecified",
    category: "",
    sendEmail: false,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [stuRes, secRes, setRes] = await Promise.all([
        fetch("/api/onboarding/students", { cache: "no-store" }),
        fetch("/api/masters/sections", { cache: "no-store" }),
        fetch("/api/settings", { cache: "no-store" }),
      ]);
      const [stuJson, secJson, setJson] = await Promise.all([
        stuRes.json().catch(() => null),
        secRes.json().catch(() => null),
        setRes.json().catch(() => null),
      ]);

      if (!stuRes.ok || !stuJson?.success) {
        setError(stuJson?.error || "Could not load student accounts.");
        return;
      }

      const rows: ManagedUserRow[] = (stuJson.data || []).map((u: {
        id: string;
        loginId: string;
        name: string;
        email: string;
        phone: string | null;
        status: string;
        mustChangePassword: boolean;
        lastLoginAt: string | null;
        studentProfile?: {
          semester: number;
          section: string;
          departmentRel: { code: string };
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
        scopeLabel: u.studentProfile
          ? `${u.studentProfile.departmentRel.code} Sem ${u.studentProfile.semester} · ${u.studentProfile.section}`
          : "Unassigned",
      }));

      setUsers(rows);
      const secList: AssignedSectionOption[] = secJson?.data || [];
      setSections(secList);
      setEmailEnabled(Boolean(setJson?.data?.emailEnabled && setJson?.data?.smtpConfigured));
      setForm((prev) => ({
        ...prev,
        sectionId: prev.sectionId || secList[0]?.id || "",
      }));
    } catch {
      setError("Network error loading assigned section students.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/onboarding/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        showToast("Onboarding Failed", json?.error || "Could not onboard student.", "error");
        return;
      }

      setSingleOpen(false);
      setForm({
        name: "",
        email: "",
        phone: "",
        sectionId: sections[0]?.id || "",
        dateOfBirth: "2005-01-15",
        guardianName: "",
        guardianPhone: "",
        admissionYear: new Date().getFullYear(),
        gender: "Unspecified",
        category: "",
        sendEmail: false,
      });
      setSlipCreds([json.data]);
      await loadData();
    } catch {
      showToast("Network Error", "Could not create student account.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StaggerGroup className="space-y-6 font-sans">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Faculty" }, { label: "Onboard Students" }]}
          title="Section Student Onboarding"
          subtitle="Provision student accounts with atomic USN generation for sections assigned to you."
          meta={<Badge variant="brand">{sections.length} Assigned Section(s)</Badge>}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                icon={FileSpreadsheet}
                disabled={sections.length === 0}
                onClick={() => setBulkOpen(true)}
              >
                Bulk Import CSV
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                disabled={sections.length === 0}
                onClick={() => setSingleOpen(true)}
              >
                Onboard Student
              </Button>
            </div>
          }
        />
      </StaggerItem>

      {sections.length === 0 && !loading && (
        <StaggerItem>
          <InlineCallout
            severity="warning"
            title="No sections assigned to your faculty account"
            description="Your Department HOD or Administration must assign at least one active Section to you in Masters > Sections before you can onboard students."
          />
        </StaggerItem>
      )}

      <StaggerItem>
        {loading ? (
          <TableSkeleton rows={5} columns={5} />
        ) : error ? (
          <ErrorState title="Student Onboarding Error" message={error} onRetry={loadData} />
        ) : (
          <ManagedUsersTable
            roleLabel="Student"
            users={users}
            onRefresh={loadData}
            onCredentialsGenerated={(c) => setSlipCreds([c])}
          />
        )}
      </StaggerItem>

      <Modal
        isOpen={singleOpen}
        onClose={() => setSingleOpen(false)}
        title="Onboard Student"
        description="Generates an atomic USN Login ID and one-time temporary password."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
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
            <FormField label="Email Address" required>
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
            <FormField label="Student Phone" required>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface font-mono"
              />
            </FormField>
            <FormField label="Assigned Section" required>
              <select
                required
                value={form.sectionId}
                onChange={(e) => setForm({ ...form, sectionId: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              >
                {sections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.department.code} Sem {s.semester} · {s.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Admission Year" required>
              <input
                type="number"
                required
                min={2015}
                max={2040}
                value={form.admissionYear}
                onChange={(e) => setForm({ ...form, admissionYear: Number(e.target.value) })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface font-mono"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <FormField label="Date of Birth" required>
              <input
                type="date"
                required
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              />
            </FormField>
            <FormField label="Guardian Name" required>
              <input
                type="text"
                required
                value={form.guardianName}
                onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              />
            </FormField>
            <FormField label="Guardian Phone" required>
              <input
                type="text"
                required
                value={form.guardianPhone}
                onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface font-mono"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField label="Gender">
              <select
                value={form.gender}
                onChange={(e) =>
                  setForm({ ...form, gender: e.target.value as "Male" | "Female" | "Other" | "Unspecified" })
                }
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              >
                <option value="Unspecified">Unspecified</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </FormField>
            <FormField label="Category" hint="Optional (GM, OBC, SC, ST)">
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              />
            </FormField>
          </div>

          {emailEnabled && (
            <label className="flex items-center gap-2 text-xs text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.sendEmail}
                onChange={(e) => setForm({ ...form, sendEmail: e.target.checked })}
                className="w-4 h-4 accent-brand-700"
              />
              <span>Email USN and temporary password to student</span>
            </label>
          )}

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setSingleOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={submitting} icon={UserPlus}>
              {submitting ? "Generating USN..." : "Create Student Account"}
            </Button>
          </div>
        </form>
      </Modal>

      <BulkCsvModal
        isOpen={bulkOpen}
        onClose={() => setBulkOpen(false)}
        targetRole="STUDENT"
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
