"use client";

import React, { useMemo, useState } from "react";
import { Edit3, KeyRound, RefreshCw, Search, ShieldOff, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StatusDot } from "@/components/ui/StatusDot";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { FormField } from "@/components/ui/FormField";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useDepartment } from "@/context/DepartmentContext";
import type { CredentialSlipItem } from "@/components/onboarding/CredentialSlipModal";

export interface ManagedUserRow {
  id: string;
  loginId: string;
  name: string;
  email: string;
  phone: string | null;
  status: string;
  mustChangePassword: boolean;
  lastLoginAt: string | null;
  scopeLabel: string;
  designation?: string;
  qualification?: string;
  specialization?: string;
  officeRoom?: string;
}

interface ManagedUsersTableProps {
  roleLabel: string;
  users: ManagedUserRow[];
  onRefresh: () => Promise<void>;
  onCredentialsGenerated: (cred: CredentialSlipItem) => void;
}

export function ManagedUsersTable({
  roleLabel,
  users,
  onRefresh,
  onCredentialsGenerated,
}: ManagedUsersTableProps) {
  const { showToast } = useDepartment();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  const [editingUser, setEditingUser] = useState<ManagedUserRow | null>(null);
  const [editForm, setEditForm] = useState({ name: "", email: "", phone: "", officeRoom: "" });
  const [savingEdit, setSavingEdit] = useState(false);

  const [confirmAction, setConfirmAction] = useState<{
    type: "reset" | "regenerate" | "deactivate" | "reactivate";
    user: ManagedUserRow;
  } | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchStatus = statusFilter === "ALL" || u.status === statusFilter;
      const matchQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.loginId.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.scopeLabel.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [users, search, statusFilter]);

  const openEdit = (u: ManagedUserRow) => {
    setEditingUser(u);
    setEditForm({
      name: u.name,
      email: u.email,
      phone: u.phone || "",
      officeRoom: u.officeRoom || "",
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/onboarding/users/${editingUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        showToast("Update Failed", json?.error || "Could not update user.", "error");
        return;
      }
      setEditingUser(null);
      showToast("Account Updated", `Updated details for ${editingUser.loginId}.`);
      await onRefresh();
    } catch {
      showToast("Error", "Network error updating account.", "error");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleExecuteConfirm = async () => {
    if (!confirmAction) return;
    const { type, user } = confirmAction;
    setBusyAction(true);
    try {
      let url = "";
      let body: Record<string, unknown> = {};
      if (type === "reset") {
        url = `/api/onboarding/users/${user.id}/reset-password`;
      } else if (type === "regenerate") {
        url = `/api/onboarding/users/${user.id}/regenerate-credentials`;
      } else {
        url = `/api/onboarding/users/${user.id}/status`;
        body = { status: type === "deactivate" ? "INACTIVE" : "ACTIVE" };
      }

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        showToast("Action Blocked", json?.error || "Unable to complete request.", "error");
        return;
      }

      setConfirmAction(null);
      if (type === "reset" || type === "regenerate") {
        onCredentialsGenerated(json.data);
        showToast(
          type === "reset" ? "Password Reset" : "Credentials Regenerated",
          `Issued new one-time password for ${user.name}.`
        );
      } else {
        showToast(
          type === "deactivate" ? "Account Deactivated" : "Account Reactivated",
          `${user.loginId} status set to ${type === "deactivate" ? "INACTIVE" : "ACTIVE"}.`
        );
      }
      await onRefresh();
    } catch {
      showToast("Error", "Network error executing credential action.", "error");
    } finally {
      setBusyAction(false);
    }
  };

  const columns: DataTableColumn<ManagedUserRow>[] = [
    {
      key: "loginId",
      header: "Login ID",
      sortable: true,
      sortValue: (u) => u.loginId,
      cell: (u) => <span className="font-mono font-semibold text-neutral-900">{u.loginId}</span>,
    },
    {
      key: "name",
      header: "Name & Email",
      sortable: true,
      sortValue: (u) => u.name,
      cell: (u) => (
        <div className="min-w-0">
          <p className="font-medium text-neutral-900 truncate">{u.name}</p>
          <p className="text-[11px] text-neutral-500 truncate">{u.email}</p>
        </div>
      ),
    },
    {
      key: "scopeLabel",
      header: "Scope",
      cell: (u) => <span className="text-neutral-700">{u.scopeLabel}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (u) => (
        <div className="flex flex-col gap-1">
          <StatusDot
            variant={u.status === "ACTIVE" ? "success" : "danger"}
            label={u.status}
          />
          {u.mustChangePassword && (
            <Badge variant="warning" size="sm">First Login Pending</Badge>
          )}
        </div>
      ),
    },
    {
      key: "actions",
      header: "Credentials & Actions",
      align: "right",
      cell: (u) => (
        <div className="flex items-center justify-end gap-1.5 flex-wrap">
          <Button variant="ghost" size="xs" icon={Edit3} onClick={() => openEdit(u)}>
            Edit
          </Button>
          <Button
            variant="secondary"
            size="xs"
            icon={KeyRound}
            onClick={() => setConfirmAction({ type: "reset", user: u })}
          >
            Reset PW
          </Button>
          <Button
            variant="secondary"
            size="xs"
            icon={RefreshCw}
            onClick={() => setConfirmAction({ type: "regenerate", user: u })}
          >
            New ID
          </Button>
          {u.status === "ACTIVE" ? (
            <Button
              variant="danger"
              size="xs"
              icon={ShieldOff}
              onClick={() => setConfirmAction({ type: "deactivate", user: u })}
            >
              Deactivate
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="xs"
              icon={ShieldCheck}
              onClick={() => setConfirmAction({ type: "reactivate", user: u })}
            >
              Reactivate
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex rounded-[8px] border border-border-subtle bg-surface-subtle p-0.5 text-xs">
          {(["ALL", "ACTIVE", "INACTIVE"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-[6px] font-medium transition-colors ${
                statusFilter === st
                  ? "bg-surface text-brand-700 shadow-card font-semibold"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              {st === "ALL" ? `All (${users.length})` : st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${roleLabel.toLowerCase()} by ID, name, email...`}
            className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
          />
        </div>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(u) => u.id}
        emptyTitle={`No ${roleLabel.toLowerCase()} accounts onboarded`}
        emptyDescription={`Onboard a ${roleLabel.toLowerCase()} individually or via Bulk CSV above.`}
      />

      {/* Edit Modal */}
      {editingUser && (
        <Modal
          isOpen
          onClose={() => setEditingUser(null)}
          title={`Edit ${roleLabel}: ${editingUser.loginId}`}
          size="md"
        >
          <form onSubmit={handleSaveEdit} className="space-y-3.5 text-xs">
            <FormField label="Full Name" required>
              <input
                type="text"
                required
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              />
            </FormField>
            <FormField label="Official Email" required>
              <input
                type="email"
                required
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
              />
            </FormField>
            <FormField label="Phone" required>
              <input
                type="text"
                required
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface font-mono"
              />
            </FormField>
            {editingUser.officeRoom !== undefined && (
              <FormField label="Office / Room">
                <input
                  type="text"
                  value={editForm.officeRoom}
                  onChange={(e) => setEditForm({ ...editForm, officeRoom: e.target.value })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] bg-surface"
                />
              </FormField>
            )}
            <div className="pt-2 flex justify-end gap-2">
              <Button variant="secondary" size="sm" type="button" onClick={() => setEditingUser(null)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit" loading={savingEdit}>
                {savingEdit ? "Saving..." : "Save Details"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Confirmation Dialog */}
      {confirmAction && (
        <ConfirmDialog
          isOpen
          onClose={() => setConfirmAction(null)}
          onConfirm={() => void handleExecuteConfirm()}
          title={
            confirmAction.type === "reset"
              ? `Reset password for ${confirmAction.user.name}?`
              : confirmAction.type === "regenerate"
                ? `Regenerate Login ID & password for ${confirmAction.user.name}?`
                : confirmAction.type === "deactivate"
                  ? `Deactivate ${confirmAction.user.name} (${confirmAction.user.loginId})?`
                  : `Reactivate ${confirmAction.user.name}?`
          }
          description={
            confirmAction.type === "reset"
              ? "Generates a new one-time temporary password, revokes active sessions, and enforces password rotation on next login."
              : confirmAction.type === "regenerate"
                ? "Assigns a fresh Login ID from the atomic sequence, generates a temporary password, and revokes active sessions."
                : confirmAction.type === "deactivate"
                  ? "Soft-disables login access immediately while preserving audit and academic records. Dependent assignments must be cleared first."
                  : "Restores login access for this account."
          }
          confirmLabel={
            confirmAction.type === "deactivate" ? "Deactivate Account" : "Confirm"
          }
          isLoading={busyAction}
          isDestructive={confirmAction.type === "deactivate" || confirmAction.type === "regenerate"}
        />
      )}
    </div>
  );
}
