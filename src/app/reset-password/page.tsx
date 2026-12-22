"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { KeyRound, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { InlineCallout } from "@/components/ui/InlineCallout";

function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") || "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword, confirmPassword }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || "Could not complete password reset.");
        return;
      }
      router.push("/login");
    } catch {
      setError("Network error during password reset.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-page text-neutral-900 hero-mesh hero-grain flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[460px] rounded-[18px] bg-surface shadow-bento border border-border-subtle p-6 sm:p-7 space-y-5">
        <div className="space-y-1 pb-4 border-b border-border-subtle">
          <div className="flex items-center gap-2 text-brand-700">
            <KeyRound className="w-4 h-4" />
            <span className="overline-label">Token Verification</span>
          </div>
          <h1 className="font-serif text-2xl font-medium text-neutral-900">
            Choose New Password
          </h1>
        </div>

        {!token && (
          <InlineCallout
            severity="critical"
            title="Missing Reset Token"
            description="This reset URL is incomplete. Request a fresh link or contact your administrator."
          />
        )}

        {error && (
          <InlineCallout severity="critical" title="Reset Failed" description={error} />
        )}

        {token && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="rp-new"
                className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-600"
              >
                New Password
              </label>
              <input
                id="rp-new"
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full h-10 px-3 text-xs bg-surface border border-neutral-300 rounded-[8px]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="rp-confirm"
                className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-600"
              >
                Confirm New Password
              </label>
              <input
                id="rp-confirm"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full h-10 px-3 text-xs bg-surface border border-neutral-300 rounded-[8px]"
              />
            </div>

            <Button type="submit" variant="primary" className="w-full justify-center" loading={submitting} icon={Lock}>
              {submitting ? "Updating..." : "Reset Password"}
            </Button>
          </form>
        )}

        <Link href="/login" className="inline-block text-xs text-brand-700 hover:underline">
          Return to Sign In
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-page" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
