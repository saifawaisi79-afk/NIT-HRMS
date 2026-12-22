"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FileSpreadsheet, Plus, ShieldPlus } from "lucide-react";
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

interface DeptOption {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
  hodProfiles: Array<{ user: { status: string } }>;
}

export default function OnboardHodsPage() {
  const { showToast } = useDepartment();
  const [users, setUsers] = useState<ManagedUserRow[]>([]);
  const [departments, setDepartments] = useState<DeptOption[]>([]);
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
    departmentId: "",
    designation: "Professor & Head",
    employeeCode: "",
    joiningDate: new Date().toISOString().slice(0, 10),
    officeRoom: "",
    sendEmail: false,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [hodRes, deptRes, setRes] = await Promise.all([
        fetch("/api/onboarding/hods", { cache: "no-store" }),
        fetch("/api/masters/departments", { cache: "no-store" }),
        fetch("/api/settings", { cache: "no-store" }),
      ]);
      const [hodJson, deptJson, setJson] = await Promise.all([
        hodRes.json().catch(() => null),
        deptRes.json().catch(() => null),
        setRes.json().catch(() => null),
      ]);

      if (!hodRes.ok || !hodJson?.success) {
        setError(hodJson?.error || "Could not load HOD accounts.");
        return;
      }

      const rows: ManagedUserRow[] = (hodJson.data || []).map((u: {
        id: string;
        loginId: string;
        name: string;
        email: string;
        phone: string | null;
        status: string;
        mustChangePassword: boolean;
        lastLoginAt: string | null;
        hodProfile?: {
          designation: string;
          officeRoom?: string | null;
          department: { code: string; name: string };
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
        scopeLabel: u.hodProfile
          ? `${u.hodProfile.department.code} — ${u.hodProfile.department.name}`
          : "Unassigned",
        designation: u.hodProfile?.designation,
        officeRoom: u.hodProfile?.officeRoom || "",
      }));

      setUsers(rows);
      const deptList: DeptOption[] = deptJson?.data || [];
      setDepartments(deptList);
      setEmailEnabled(Boolean(setJson?.data?.emailEnabled && setJson?.data?.smtpConfigured));

      const vacantDept = deptList.find((d) => d.isActive && d.hodProfiles.length === 0);
      setForm((prev) => ({
        ...prev,
        departmentId: prev.departmentId || vacantDept?.id || deptList[0]?.id || "",
      }));
    } catch {
      setError("Network error loading HOD onboarding registry.");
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
      const res = await fetch("/api/onboarding/hods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        showToast("Onboarding Failed", json?.error || "Could not create HOD account.", "error");
        return;
      }

      setSingleOpen(false);
      setForm({
        name: "",
        email: "",
        phone: "",
        departmentId: "",
        designation: "Professor & Head",
        employeeCode: "",
        joiningDate: new Date().toISOString().slice(0, 10),
        officeRoom: "",
        sendEmail: false,
      });
      setSlipCreds([json.data]);
      await loadData();
    } catch {
      showToast("Network Error", "Could not create HOD account.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StaggerGroup className="space-y-6 font-sans">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Administration" }, { label: "Onboard HODs" }]}
          title="Head of Department Onboarding"
          subtitle="Provision department HOD accounts with collision-safe login IDs and one-time temporary credentials."
          meta={<Badge variant="brand">Admin Scope Only</Badge>}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" icon={FileSpreadsheet} onClick={() => setBulkOpen(true)}>
                Bulk Import CSV
              </Button>
              <Button variant="primary" size="sm" icon={Plus} onClick={() => setSingleOpen(true)}>
                Onboard HOD
              </Button>
            </div>
          }
        />
      </StaggerItem>

      {departments.length === 0 && !loading && (
        <StaggerItem>
          <InlineCallout
            severity="warning"
            title="Create at least one Department first"
            description="Every HOD must be bound to an active department before login credentials can be issued."
            actionLabel="Go to Departments Master"
            actionHref="/masters/departments"
          />
        </StaggerItem>
      )}

      <StaggerItem>
        {loading ? (
          <TableSkeleton rows={5} columns={5} />
        ) : error ? (
          <ErrorState title="HOD Registry Error" message={error} onRetry={loadData} />
        ) : (
          <ManagedUsersTable
            roleLabel="HOD"
            users={users}
            onRefresh={loadData}
            onCredentialsGenerated={(c) => setSlipCreds([c])}
          />
        )}
      </StaggerItem>

      <Modal
        isOpen={singleOpen}
        onClose={() => setSingleOpen(false)}
        title="Onboard Head of Department"
        description="Generates an atomic HOD Login ID and one-time temporary password."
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField label="Phone Number" required hint="10-digit Indian mobile">
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="9845012345"
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface font-mono"
              />
            </FormField>
            <FormField label="Department" required>
              <select
                required
                value={form.departmentId}
                onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              >
                <option value="">Select department...</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id} disabled={d.hodProfiles.length > 0}>
                    {d.code} — {d.name} {d.hodProfiles.length > 0 ? "(Active HOD Assigned)" : ""}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <FormField label="Designation" required>
              <input
                type="text"
                required
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              />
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
            <FormField label="Employee Code" hint="Optional legacy ref">
              <input
                type="text"
                value={form.employeeCode}
                onChange={(e) => setForm({ ...form, employeeCode: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface font-mono"
              />
            </FormField>
          </div>

          <FormField label="Chamber / Office Room">
            <input
              type="text"
              value={form.officeRoom}
              onChange={(e) => setForm({ ...form, officeRoom: e.target.value })}
              className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
            />
          </FormField>

          {emailEnabled && (
            <label className="flex items-center gap-2 text-xs text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.sendEmail}
                onChange={(e) => setForm({ ...form, sendEmail: e.target.checked })}
                className="w-4 h-4 accent-brand-700"
              />
              <span>Send temporary credentials to official email automatically</span>
            </label>
          )}

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setSingleOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={submitting}
              disabled={!form.departmentId}
              icon={ShieldPlus}
            >
              {submitting ? "Generating Credentials..." : "Create HOD & Generate Credentials"}
            </Button>
          </div>
        </form>
      </Modal>

      <BulkCsvModal
        isOpen={bulkOpen}
        onClose={() => setBulkOpen(false)}
        targetRole="HOD"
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
