"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, KeyRound, Lock, LogOut, ShieldAlert } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";

export default function ChangePasswordPage() {
  const router = useRouter();
  const { authUser, signOut, refreshWorkspace, showToast } = useDepartment();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checks = [
    { label: "At least 10 characters", ok: newPassword.length >= 10 },
    { label: "One uppercase letter (A-Z)", ok: /[A-Z]/.test(newPassword) },
    { label: "One lowercase letter (a-z)", ok: /[a-z]/.test(newPassword) },
    { label: "One number (0-9)", ok: /[0-9]/.test(newPassword) },
    { label: "One special character", ok: /[^A-Za-z0-9]/.test(newPassword) },
    {
      label: "Different from current temporary password",
      ok: Boolean(newPassword) && newPassword !== currentPassword,
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.error || "Could not update password.");
        return;
      }

      showToast(
        "Password Updated",
        "Your personal password is active. All older sessions were terminated.",
        "success"
      );
      await refreshWorkspace();
      router.push("/");
      router.refresh();
    } catch {
      setError("Network failure while updating password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-page text-neutral-900 hero-mesh hero-grain flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[480px] rounded-[18px] bg-surface shadow-bento border border-border-subtle p-6 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-border-subtle">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-brand-700" />
              <span className="overline-label">Account Security</span>
            </div>
            <h1 className="font-serif text-2xl font-medium text-neutral-900">
              Set Personal Password
            </h1>
            <p className="text-xs text-neutral-500">
              {authUser
                ? `Signed in as ${authUser.name} (${authUser.loginId}). Replace your initial or reset temporary password before continuing.`
                : "Replace your temporary password before entering the workspace."}
            </p>
          </div>
          <StatusDot label="Required" variant="warning" />
        </div>

        {error && (
          <div
            role="alert"
            className="p-3 rounded-[10px] bg-danger-bg border border-danger-border text-danger text-xs font-medium flex items-start gap-2"
          >
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="current-password"
              className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-600"
            >
              Current / Temporary Password
            </label>
            <input
              id="current-password"
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current temporary password"
              className="w-full h-10 px-3 text-xs text-neutral-900 bg-surface border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="new-password"
              className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-600"
            >
              New Password
            </label>
            <input
              id="new-password"
              type="password"
              required
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Create strong personal password"
              className="w-full h-10 px-3 text-xs text-neutral-900 bg-surface border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="confirm-password"
              className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-600"
            >
              Confirm New Password
            </label>
            <input
              id="confirm-password"
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full h-10 px-3 text-xs text-neutral-900 bg-surface border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
            />
          </div>

          <div className="p-3 rounded-[10px] bg-surface-subtle border border-border-subtle space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-neutral-600">
              Password Policy
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
              {checks.map((c) => (
                <li
                  key={c.label}
                  className={`flex items-center gap-1.5 ${
                    c.ok ? "text-success font-medium" : "text-neutral-500"
                  }`}
                >
                  <Check className={`w-3.5 h-3.5 shrink-0 ${c.ok ? "opacity-100" : "opacity-30"}`} />
                  <span>{c.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => void signOut()} icon={LogOut}>
              Sign Out
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={submitting} icon={Lock}>
              {submitting ? "Saving..." : "Update Password"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
