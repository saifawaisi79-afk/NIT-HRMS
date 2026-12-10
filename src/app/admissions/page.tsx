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
    <div className="space-y-5 animate-fade-in text-slate-800">
      <Breadcrumbs items={[{ label: "Administration" }, { label: "Admissions", href: "/admissions" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              B.Tech Admissions Pipeline 2026–27
            </h1>
            <Badge variant="brand">Admissions Office</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Candidate verification, entrance exam rank scrutiny, and seat allocation
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => showToast("Admissions Exported", "Candidate rank list CSV downloaded.")}
          leftIcon={<Download className="w-3.5 h-3.5" />}
        >
          Export Intake Merit List
        </Button>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search candidate name or application number..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md outline-none focus:border-slate-500"
            />
          </div>

          <div className="flex items-center gap-1 text-xs">
            {["All", "Applied", "Under Review", "Approved", "Admitted"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 font-medium rounded-md transition ${
                  statusFilter === st
                    ? "bg-brand-50 text-brand-700 font-medium border border-brand-200"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px] font-semibold">
                <th className="py-2.5 px-3">App Number</th>
                <th className="py-2.5 px-3">Applicant Name</th>
                <th className="py-2.5 px-3">Program Applied</th>
                <th className="py-2.5 px-3">Entrance Exam</th>
                <th className="py-2.5 px-3 text-right">Rank</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAdmissions.map((adm) => (
                <tr key={adm.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-3 font-mono font-medium text-slate-800">{adm.appNumber}</td>
                  <td className="py-2.5 px-3">
                    <p className="font-semibold text-slate-900">{adm.fullName}</p>
                    <p className="text-[10px] text-slate-400">{adm.email} • {adm.phone}</p>
                  </td>
                  <td className="py-2.5 px-3 text-slate-700">{adm.program}</td>
                  <td className="py-2.5 px-3 text-slate-600">{adm.entranceExam}</td>
                  <td className="py-2.5 px-3 text-right font-medium text-slate-900 tabular-nums">
                    #{adm.rank}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">{adm.category}</td>
                  <td className="py-2.5 px-3">
                    <Badge variant={getStatusVariant(adm.status) as any} dot>
                      {adm.status}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {adm.status !== "Admitted" && (
                        <button
                          onClick={() => updateAdmissionStatus(adm.id, "Admitted")}
                          className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-medium transition"
                        >
                          Confirm Seat
                        </button>
                      )}
                      {adm.status === "Applied" && (
                        <button
                          onClick={() => updateAdmissionStatus(adm.id, "Under Review")}
                          className="px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-100 text-slate-700 text-[11px] font-medium transition"
                        >
                          Review
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredAdmissions.length === 0 && (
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
        )}
      </div>
    </div>
  );
}
