"use client";

import React, { useMemo, useState } from "react";
import { UserPlus, Search, Download } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { Tabs } from "@/components/ui/Tabs";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";

export default function AdmissionsPage() {
  const { admissions, updateAdmissionStatus, showToast } = useDepartment();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  type AdmissionRow = (typeof admissions)[number];

  const filteredAdmissions = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return admissions.filter((a) => {
      const matchesSearch =
        !q ||
        a.fullName.toLowerCase().includes(q) ||
        a.appNumber.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "All" || a.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [admissions, searchTerm, statusFilter]);

  const columns: DataTableColumn<AdmissionRow>[] = [
    {
      key: "appNumber",
      header: "Application No",
      sortable: true,
      sortValue: (a) => a.appNumber,
      cell: (a) => <span className="font-mono font-medium text-neutral-700">{a.appNumber}</span>,
    },
    {
      key: "fullName",
      header: "Applicant Name",
      sortable: true,
      sortValue: (a) => a.fullName,
      cell: (a) => (
        <div>
          <p className="font-medium text-neutral-900 whitespace-nowrap">{a.fullName}</p>
          <p className="text-[11px] text-neutral-500 whitespace-nowrap">
            {a.email} · {a.phone}
          </p>
        </div>
      ),
    },
    {
      key: "program",
      header: "Program Applied",
      cell: (a) => <span className="text-neutral-700">{a.program}</span>,
    },
    {
      key: "entranceExam",
      header: "Entrance Exam",
      cell: (a) => <span className="text-neutral-600">{a.entranceExam}</span>,
    },
    {
      key: "rank",
      header: "Rank",
      align: "right",
      sortable: true,
      sortValue: (a) => a.rank,
      cell: (a) => (
        <span className="font-mono font-medium text-neutral-900 tabular-nums">#{a.rank}</span>
      ),
    },
    {
      key: "category",
      header: "Category",
      cell: (a) => <span className="text-neutral-600">{a.category}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (a) => <StatusDot status={a.status} />,
    },
    {
      key: "action",
      header: "Action",
      align: "right",
      cell: (adm) => (
        <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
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
      ),
    },
  ];

  return (
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Administration" }, { label: "Admissions" }]}
          title="B.Tech Admissions Pipeline 2026–27"
          subtitle="Candidate document scrutiny, KCET/COMEDK rank verification, and seat confirmation."
          meta={<Badge variant="brand">Admissions Office</Badge>}
          actions={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => showToast("Admissions Exported", "Candidate rank list CSV downloaded.")}
              icon={Download}
            >
              Export Intake Merit List
            </Button>
          }
        />
      </StaggerItem>

      <StaggerItem className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Tabs
            items={["All", "Applied", "Under Review", "Approved", "Admitted"].map((st) => ({
              id: st,
              label: st,
              count:
                st === "All"
                  ? admissions.length
                  : admissions.filter((a) => a.status === st).length,
            }))}
            activeId={statusFilter}
            onChange={setStatusFilter}
            layoutId="admissions-status-tabs"
          />

          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search candidate or app number..."
              className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-neutral-900 placeholder:text-neutral-400 border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
            />
          </div>
        </div>

        <DataTable
          data={filteredAdmissions}
          columns={columns}
          keyExtractor={(a) => a.id}
          emptyTitle="No admission records found"
          emptyDescription="Adjust your search query or status filter to see applicants."
          emptyActionLabel="Reset Search"
          onEmptyAction={() => {
            setSearchTerm("");
            setStatusFilter("All");
          }}
        />
      </StaggerItem>
    </StaggerGroup>
  );
}
