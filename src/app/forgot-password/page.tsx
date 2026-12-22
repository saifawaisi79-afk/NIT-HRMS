"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Info, KeyRound, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { InlineCallout } from "@/components/ui/InlineCallout";

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState("");
  const [emailConfigured, setEmailConfigured] = useState<boolean | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/forgot-password")
      .then((r) => r.json())
      .then((d) => setEmailConfigured(Boolean(d.emailConfigured)))
      .catch(() => setEmailConfigured(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || "Unable to submit request.");
        return;
      }
      setFeedback(json.message);
    } catch {
      setError("Network error while checking reset service.");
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
            <span className="overline-label">Credential Recovery</span>
          </div>
          <h1 className="font-serif text-2xl font-medium text-neutral-900">
            Reset Account Password
          </h1>
          <p className="text-xs text-neutral-500">
            Recover access using email reset links (when enabled) or through your onboarding authority.
          </p>
        </div>

        {emailConfigured === false && (
          <InlineCallout
            severity="info"
            title="Self-service email reset is not configured"
            description="Password resets are issued securely by your onboarding authority: Administration resets HODs, Department HODs reset Faculty, and assigned Faculty reset Students."
          />
        )}

        {feedback && (
          <InlineCallout
            severity="success"
            title="Reset Request Processed"
            description={feedback}
          />
        )}

        {error && (
          <InlineCallout
            severity="critical"
            title="Request Failed"
            description={error}
          />
        )}

        {emailConfigured && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="forgot-id"
                className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-600"
              >
                Login ID or Registered Email
              </label>
              <input
                id="forgot-id"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Enter your Login ID or email"
                className="w-full h-10 px-3 text-xs text-neutral-900 bg-surface border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
              />
            </div>
            <Button type="submit" variant="primary" className="w-full justify-center" loading={submitting} icon={Mail}>
              {submitting ? "Sending..." : "Send Reset Link"}
            </Button>
          </form>
        )}

        {emailConfigured === false && (
          <div className="p-3.5 rounded-[10px] bg-surface-subtle border border-border-subtle text-xs text-neutral-600 space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-neutral-800">
              <Info className="w-3.5 h-3.5 text-brand-700" />
              <span>Who can reset your password?</span>
            </div>
            <ul className="space-y-1 pl-4 list-disc text-[11px] text-neutral-500">
              <li>Students: Request reset from your assigned Section Faculty.</li>
              <li>Faculty: Request reset from your Department HOD.</li>
              <li>HODs: Request reset from the Administration Office.</li>
            </ul>
          </div>
        )}

        <div className="pt-2 border-t border-border-subtle">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-700 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
