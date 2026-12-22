"use client";

import React, { useState } from "react";
import { Download, FileSpreadsheet, Upload, CheckCircle2, XCircle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { InlineCallout } from "@/components/ui/InlineCallout";
import { buildSafeCsv } from "@/lib/csv";
import type { CredentialSlipItem } from "@/components/onboarding/CredentialSlipModal";

interface BulkPreviewRow {
  rowNumber: number;
  status: "ACCEPTED" | "REJECTED";
  errors: string[];
  raw: Record<string, string>;
}

interface BulkCsvModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetRole: "HOD" | "FACULTY" | "STUDENT";
  onCommitted: (credentials: CredentialSlipItem[]) => void;
}

const TEMPLATES: Record<"HOD" | "FACULTY" | "STUDENT", { headers: string[]; sample: string[] }> = {
  HOD: {
    headers: ["fullName", "email", "phone", "departmentCode", "designation", "employeeCode", "joiningDate", "officeRoom"],
    sample: ["Dr. Example Name", "hod.dept@institution.edu", "9845011111", "CSE", "Professor & Head", "EMP-HOD-01", "2026-08-01", "Block A-301"],
  },
  FACULTY: {
    headers: ["fullName", "email", "phone", "departmentCode", "designation", "qualification", "specialization", "joiningDate", "officeRoom", "sections"],
    sample: ["Prof. Example Name", "faculty@institution.edu", "9845022222", "CSE", "Assistant Professor", "M.Tech, Ph.D", "Distributed Systems", "2026-08-01", "Block A-204", "V-A;V-B"],
  },
  STUDENT: {
    headers: ["fullName", "email", "phone", "section", "semester", "dob", "guardianName", "guardianPhone", "admissionYear", "gender", "category"],
    sample: ["Student Full Name", "student@institution.edu", "9845033333", "V-A", "5", "2005-05-14", "Guardian Name", "9845044444", "2024", "Male", "GM"],
  },
};

export function BulkCsvModal({
  isOpen,
  onClose,
  targetRole,
  onCommitted,
}: BulkCsvModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [previewRows, setPreviewRows] = useState<BulkPreviewRow[] | null>(null);
  const [acceptedCount, setAcceptedCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setFile(null);
    setPreviewRows(null);
    setAcceptedCount(0);
    setRejectedCount(0);
    setError(null);
  };

  const downloadTemplate = () => {
    const tpl = TEMPLATES[targetRole];
    const csv = buildSafeCsv(tpl.headers, [tpl.sample]);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bulk-onboard-${targetRole.toLowerCase()}-template.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePreview = async (selectedFile: File) => {
    setFile(selectedFile);
    setError(null);
    setLoadingPreview(true);
    try {
      const fd = new FormData();
      fd.append("targetRole", targetRole);
      fd.append("file", selectedFile);

      const res = await fetch("/api/onboarding/bulk?mode=preview", {
        method: "POST",
        body: fd,
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.error || "Could not parse CSV file.");
        setPreviewRows(null);
        return;
      }
      setPreviewRows(json.data.rows || []);
      setAcceptedCount(json.data.acceptedCount || 0);
      setRejectedCount(json.data.rejectedCount || 0);
    } catch {
      setError("Network error validating CSV file.");
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleCommit = async () => {
    if (!file || acceptedCount === 0) return;
    setCommitting(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("targetRole", targetRole);
      fd.append("file", file);

      const res = await fetch("/api/onboarding/bulk?mode=commit", {
        method: "POST",
        body: fd,
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.error || "Bulk onboarding commit failed.");
        return;
      }
      const creds: CredentialSlipItem[] = json.data.credentials || [];
      reset();
      onClose();
      onCommitted(creds);
    } catch {
      setError("Network error during bulk onboarding.");
    } finally {
      setCommitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        reset();
        onClose();
      }}
      title={`Bulk CSV Import — ${targetRole}s`}
      description="Dry-run validate every row before creating accounts. Maximum 512 KB and 200 rows per file."
      size="2xl"
      footer={
        <div className="flex items-center justify-between w-full gap-3">
          <Button variant="secondary" size="sm" icon={Download} onClick={downloadTemplate}>
            Download Template CSV
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                reset();
                onClose();
              }}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!previewRows || acceptedCount === 0}
              loading={committing}
              onClick={() => void handleCommit()}
            >
              {committing ? "Creating Accounts..." : `Create ${acceptedCount} Valid Account(s)`}
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        {error && <InlineCallout severity="critical" title="Validation Error" description={error} />}

        <label className="flex flex-col items-center justify-center gap-2 p-6 rounded-[12px] border-2 border-dashed border-neutral-300 bg-surface-subtle hover:border-brand-500 cursor-pointer transition-colors">
          <FileSpreadsheet className="w-6 h-6 text-brand-700" />
          <span className="font-semibold text-neutral-900">
            {file ? file.name : "Choose a .csv file to dry-run validate"}
          </span>
          <span className="text-[11px] text-neutral-500">
            Required columns: {TEMPLATES[targetRole].headers.slice(0, 5).join(", ")}...
          </span>
          <input
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handlePreview(f);
            }}
          />
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-surface border border-neutral-300 text-[11px] font-medium text-neutral-700">
            <Upload className="w-3.5 h-3.5" />
            {loadingPreview ? "Validating..." : "Select CSV"}
          </span>
        </label>

        {previewRows && (
          <div className="space-y-2.5">
            <div className="flex items-center gap-3">
              <Badge variant="success">Accepted: {acceptedCount}</Badge>
              <Badge variant={rejectedCount > 0 ? "danger" : "neutral"}>
                Rejected: {rejectedCount}
              </Badge>
              <span className="text-[11px] text-neutral-500">
                Only accepted rows are provisioned; rejected rows are skipped with reasons below.
              </span>
            </div>

            <div className="max-h-64 overflow-y-auto border border-border-subtle rounded-[10px]">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 bg-surface-subtle border-b border-border-subtle text-[11px] uppercase text-neutral-500">
                  <tr>
                    <th className="py-2 px-3">Row</th>
                    <th className="py-2 px-3">Name</th>
                    <th className="py-2 px-3">Email</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3">Report</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {previewRows.map((r) => (
                    <tr key={r.rowNumber} className="hover:bg-row-hover">
                      <td className="py-2 px-3 font-mono">{r.rowNumber}</td>
                      <td className="py-2 px-3 font-medium text-neutral-900">
                        {r.raw.fullname || r.raw.name || "-"}
                      </td>
                      <td className="py-2 px-3 font-mono text-neutral-600">{r.raw.email || "-"}</td>
                      <td className="py-2 px-3">
                        {r.status === "ACCEPTED" ? (
                          <span className="inline-flex items-center gap-1 text-success font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Accepted
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-danger font-medium">
                            <XCircle className="w-3.5 h-3.5" /> Rejected
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-3 text-[11px] text-neutral-600">
                        {r.errors.length > 0 ? r.errors.join("; ") : "Ready to provision"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
