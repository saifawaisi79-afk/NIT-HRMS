"use client";

import React, { useState } from "react";
import {
  UserPlus,
  Search,
  CheckCircle2,
  XCircle,
  FileText,
  Building2,
  Download,
  Award,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function AdmissionsPage() {
  const { admissions, updateAdmissionStatus, showToast } = useDepartment();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const filteredAdmissions = admissions.filter((a) => {
    const matchesSearch =
      a.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.appNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "Admitted":
        return "success";
      case "Approved":
        return "brand";
      case "Under Review":
        return "warning";
      default:
        return "neutral";
    }
  };

  return (
    <div className="space-y-5 animate-fade-in text-neutral-800">
      <Breadcrumbs items={[{ label: "Administration" }, { label: "Admissions", href: "/admissions" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="page-title">
              B.Tech Admissions Pipeline 2026–27
            </h1>
            <Badge variant="brand">Admissions Office</Badge>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            Candidate verification, entrance exam rank scrutiny, and seat allocation
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          className="self-start sm:self-auto shrink-0"
          onClick={() => showToast("Admissions Exported", "Candidate rank list CSV downloaded.")}
          leftIcon={<Download className="w-3.5 h-3.5" />}
        >
          Export Intake Merit List
        </Button>
      </div>

      {/* Main Table Container */}
      <div className="bg-surface rounded-[10px] border border-neutral-200 overflow-hidden">
        <div className="p-4 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search candidate name or application number..."
              className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-neutral-900 placeholder:text-neutral-400 border border-neutral-300 rounded-[6px] outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
            />
          </div>

          <div className="flex items-center gap-1 bg-neutral-100 p-0.5 rounded-[6px] border border-neutral-200 text-xs max-w-full overflow-x-auto self-start sm:self-auto">
            {["All", "Applied", "Under Review", "Approved", "Admitted"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 font-medium rounded-[5px] transition-colors whitespace-nowrap ${
                  statusFilter === st
                    ? "bg-surface text-brand-700 font-semibold border border-neutral-200"
                    : "text-neutral-600 hover:text-neutral-900"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="sticky top-0 z-10 bg-surface-subtle border-b border-neutral-200 text-neutral-500 uppercase tracking-[0.06em] text-[11px] font-semibold">
              <tr>
                <th className="py-2.5 px-3.5 whitespace-nowrap">App Number</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Applicant Name</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Program Applied</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Entrance Exam</th>
                <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Rank</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Category</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Status</th>
                <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filteredAdmissions.map((adm) => (
                <tr key={adm.id} className="h-11 hover:bg-row-hover transition-colors">
                  <td className="py-2.5 px-3.5 font-mono font-medium text-neutral-700 whitespace-nowrap">{adm.appNumber}</td>
                  <td className="py-2.5 px-3.5">
                    <p className="font-medium text-neutral-900 whitespace-nowrap">{adm.fullName}</p>
                    <p className="text-[11px] text-neutral-500 whitespace-nowrap">{adm.email} • {adm.phone}</p>
                  </td>
                  <td className="py-2.5 px-3.5 text-neutral-700 min-w-[200px]">{adm.program}</td>
                  <td className="py-2.5 px-3.5 text-neutral-600 whitespace-nowrap">{adm.entranceExam}</td>
                  <td className="py-2.5 px-3.5 text-right font-mono font-medium text-neutral-900 tabular-nums whitespace-nowrap">
                    #{adm.rank}
                  </td>
                  <td className="py-2.5 px-3.5 text-neutral-600 whitespace-nowrap">{adm.category}</td>
                  <td className="py-2.5 px-3.5 whitespace-nowrap">
                    <Badge variant={getStatusVariant(adm.status) as any} dot>
                      {adm.status}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      {adm.status !== "Admitted" && (
                        <Button
                          variant="primary"
                          size="xs"
                          onClick={() => updateAdmissionStatus(adm.id, "Admitted")}
                        >
                          Confirm Seat
                        </Button>
                      )}
                      {adm.status === "Applied" && (
                        <Button
                          variant="secondary"
                          size="xs"
                          onClick={() => updateAdmissionStatus(adm.id, "Under Review")}
                        >
                          Review
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredAdmissions.length === 0 && (
          <div className="p-6">
            <EmptyState
              icon={UserPlus}
              title="No admission records found"
              description="Adjust your search query or status filter to see applicants."
              action={{
                label: "Reset Search",
                onClick: () => {
                  setSearchTerm("");
                  setStatusFilter("All");
                },
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
