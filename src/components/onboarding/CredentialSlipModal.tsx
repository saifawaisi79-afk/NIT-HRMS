"use client";

import React, { useState } from "react";
import { Check, Copy, Download, Printer, ShieldAlert } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { InlineCallout } from "@/components/ui/InlineCallout";
import { Badge } from "@/components/ui/Badge";
import { buildSafeCsv } from "@/lib/csv";

export interface CredentialSlipItem {
  userId: string;
  loginId: string;
  name: string;
  email: string;
  role: string;
  tempPassword: string;
  departmentName?: string;
  sectionLabel?: string;
  emailDispatched?: boolean;
  emailNote?: string;
}

interface CredentialSlipModalProps {
  isOpen: boolean;
  credentials: CredentialSlipItem[];
  onClose: () => void;
}

export function CredentialSlipModal({
  isOpen,
  credentials,
  onClose,
}: CredentialSlipModalProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [acknowledged, setAcknowledged] = useState(false);

  const portalUrl =
    typeof window !== "undefined" ? `${window.location.origin}/login` : "/login";

  const copyValue = async (key: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {}
  };

  const handleDownloadCsv = () => {
    const csv = buildSafeCsv(
      ["Login ID", "Full Name", "Email", "Role", "Department", "Section", "Temporary Password", "Portal URL"],
      credentials.map((c) => [
        c.loginId,
        c.name,
        c.email,
        c.role,
        c.departmentName || "-",
        c.sectionLabel || "-",
        c.tempPassword,
        portalUrl,
      ])
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `credentials-one-time-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setAcknowledged(true);
  };

  const handlePrint = () => {
    setAcknowledged(true);
    window.print();
  };

  const handleSafeClose = () => {
    if (!acknowledged) return;
    setAcknowledged(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen && credentials.length > 0}
      onClose={handleSafeClose}
      title={
        credentials.length === 1
          ? "One-Time Account Credentials Generated"
          : `One-Time Credentials (${credentials.length} Accounts)`
      }
      description="Copy, download, or print this credential slip now."
      size="2xl"
      footer={
        <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
          <label className="flex items-center gap-2 text-xs text-neutral-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              className="w-4 h-4 accent-brand-700 rounded"
            />
            <span>I have saved or printed these temporary credentials</span>
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" icon={Download} onClick={handleDownloadCsv}>
              Download CSV
            </Button>
            <Button variant="secondary" size="sm" icon={Printer} onClick={handlePrint}>
              Print Slip
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!acknowledged}
              onClick={handleSafeClose}
            >
              Done &amp; Close
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="print:hidden">
          <InlineCallout
            severity="warning"
            title="Plaintext temporary passwords are shown once only"
            description="Only a one-way cryptographic hash is stored in the database. Once closed, these temporary passwords cannot be retrieved again (only reset)."
          />
        </div>

        <div className="space-y-3 max-h-[55vh] overflow-y-auto print:max-h-none print:overflow-visible">
          {credentials.map((cred) => (
            <div
              key={cred.userId}
              className="rounded-[12px] border border-neutral-300 bg-white text-neutral-900 p-4 space-y-3 print:shadow-none print:break-inside-avoid"
            >
              <div className="flex items-start justify-between gap-3 border-b border-neutral-200 pb-2.5">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.08em] text-neutral-500">
                    CSE Nexus · Official Account Credential Slip
                  </p>
                  <h3 className="text-base font-serif font-semibold text-neutral-900">
                    {cred.name}
                  </h3>
                  <p className="text-xs text-neutral-500">
                    {cred.email}
                    {cred.departmentName ? ` · ${cred.departmentName}` : ""}
                    {cred.sectionLabel ? ` · ${cred.sectionLabel}` : ""}
                  </p>
                </div>
                <Badge variant="brand">{cred.role}</Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-2.5 rounded-[8px] bg-neutral-50 border border-neutral-200 space-y-1">
                  <span className="text-[10px] uppercase font-semibold tracking-wider text-neutral-500 block">
                    Login ID
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-sm text-neutral-900">
                      {cred.loginId}
                    </span>
                    <button
                      type="button"
                      onClick={() => void copyValue(`${cred.userId}-id`, cred.loginId)}
                      aria-label={`Copy login ID ${cred.loginId}`}
                      className="p-1 text-neutral-500 hover:text-brand-700 print:hidden"
                    >
                      {copiedKey === `${cred.userId}-id` ? (
                        <Check className="w-3.5 h-3.5 text-success" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="p-2.5 rounded-[8px] bg-brand-50/70 border border-brand-200 space-y-1">
                  <span className="text-[10px] uppercase font-semibold tracking-wider text-brand-800 block">
                    Temporary Password
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-sm text-brand-900 select-all">
                      {cred.tempPassword}
                    </span>
                    <button
                      type="button"
                      onClick={() => void copyValue(`${cred.userId}-pw`, cred.tempPassword)}
                      aria-label="Copy temporary password"
                      className="p-1 text-brand-700 hover:text-brand-900 print:hidden"
                    >
                      {copiedKey === `${cred.userId}-pw` ? (
                        <Check className="w-3.5 h-3.5 text-success" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="p-2.5 rounded-[8px] bg-neutral-50 border border-neutral-200 space-y-1">
                  <span className="text-[10px] uppercase font-semibold tracking-wider text-neutral-500 block">
                    Portal URL
                  </span>
                  <p className="font-mono text-[11px] text-neutral-700 truncate">{portalUrl}</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500">
                <span className="inline-flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-warning" />
                  Password change enforced on first sign-in.
                </span>
                {cred.emailNote && <span>{cred.emailNote}</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
