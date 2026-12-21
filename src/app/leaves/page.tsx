"use client";

import React, { useMemo, useState } from "react";
import { CalendarOff, Plus, Check, X } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { LeaveItem } from "@/lib/data/cse-demo-data";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { StatCard } from "@/components/ui/StatCard";
import { Tabs } from "@/components/ui/Tabs";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { FormField } from "@/components/ui/FormField";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Avatar } from "@/components/ui/Avatar";
import { StaggerGroup, StaggerItem, CountUpNumber } from "@/components/ui/Motion";
import { formatShortDate } from "@/lib/tokens";
import { isValidDateRange } from "@/lib/validation";

export default function LeavesPage() {
  const { leaves, applyLeave, updateLeaveStatus, activePortal, showToast } = useDepartment();
  const [leaveToReject, setLeaveToReject] = useState<LeaveItem | null>(null);

  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [applicantFilter, setApplicantFilter] = useState<"All" | "Faculty" | "Student">("All");
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [dateError, setDateError] = useState<string | undefined>(undefined);

  const isStudentPortal = activePortal === "Student";
  const [formData, setFormData] = useState({
    applicantType: (isStudentPortal ? "Student" : "Faculty") as "Faculty" | "Student",
    applicantName: isStudentPortal ? "Saif Awaisi" : "Dr. Priya Sharma",
    applicantId: isStudentPortal ? "student-1NT23CS042" : "fac-2",
    applicantRoleOrUsn: isStudentPortal ? "1NT23CS042" : "Professor",
    avatar: isStudentPortal
      ? "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80"
      : "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    leaveType: "Casual Leave" as LeaveItem["leaveType"],
    startDate: "2026-09-18",
    endDate: "2026-09-19",
    days: 2,
    reason: "",
  });

  const filteredLeaves = useMemo(
    () =>
      leaves.filter((l) => {
        const matchStatus = activeFilter === "All" || l.status === activeFilter;
        const matchType = applicantFilter === "All" || l.applicantType === applicantFilter;
        return matchStatus && matchType;
      }),
    [leaves, activeFilter, applicantFilter]
  );

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.reason) return;
    if (!isValidDateRange(formData.startDate, formData.endDate)) {
      setDateError("End date must be on or after the start date.");
      return;
    }
    setDateError(undefined);
    const startMs = new Date(formData.startDate).getTime();
    const endMs = new Date(formData.endDate).getTime();
    const diffDays =
      !Number.isNaN(startMs) && !Number.isNaN(endMs)
        ? Math.max(1, Math.round((endMs - startMs) / 86400000) + 1)
        : formData.days;

    applyLeave({ ...formData, days: diffDays });
    setIsApplyModalOpen(false);
    setFormData((prev) => ({
      ...prev,
      reason: "",
    }));
  };

  const pendingCount = leaves.filter((l) => l.status === "Pending").length;
  const approvedCount = leaves.filter((l) => l.status === "Approved").length;

  const columns: DataTableColumn<LeaveItem>[] = [
    {
      key: "applicant",
      header: "Applicant",
      sortable: true,
      sortValue: (l) => l.applicantName,
      cell: (l) => (
        <div className="flex items-center gap-2.5">
          <Avatar src={l.avatar} name={l.applicantName} size="xs" shape="control" />
          <div>
            <p className="font-medium text-neutral-900 whitespace-nowrap">{l.applicantName}</p>
            <p className="text-[11px] text-neutral-500 font-mono whitespace-nowrap">
              {l.applicantRoleOrUsn}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "applicantType",
      header: "Category",
      cell: (l) => <span className="text-neutral-700 font-medium">{l.applicantType}</span>,
    },
    {
      key: "leaveType",
      header: "Leave Type",
      cell: (l) => <Badge variant="neutral">{l.leaveType}</Badge>,
    },
    {
      key: "dates",
      header: "Dates & Duration",
      sortable: true,
      sortValue: (l) => l.startDate,
      cell: (l) => (
        <div className="tabular-nums whitespace-nowrap">
          <p className="font-mono text-[11px] font-medium text-neutral-800">
            {formatShortDate(l.startDate)} – {formatShortDate(l.endDate)}
          </p>
          <p className="text-[11px] text-neutral-500">
            {l.days} day{l.days > 1 ? "s" : ""}
          </p>
        </div>
      ),
    },
    {
      key: "reason",
      header: "Reason & Remarks",
      cell: (l) => (
        <div className="max-w-xs text-neutral-600">
          <p className="line-clamp-2">{l.reason}</p>
          {l.approverRemarks && (
            <p className="text-[11px] text-success font-medium mt-0.5">
              Remark: {l.approverRemarks}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      sortValue: (l) => l.status,
      cell: (l) => (
        <StatusDot
          variant={
            l.status === "Approved"
              ? "success"
              : l.status === "Rejected"
                ? "danger"
                : "warning"
          }
          label={l.status}
        />
      ),
    },
    {
      key: "actions",
      header: "Action",
      align: "right",
      cell: (leave) => {
        if (leave.status !== "Pending") {
          return <span className="text-[11px] text-neutral-400">Processed</span>;
        }
        return (
          <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
            <Button
              variant="primary"
              size="xs"
              icon={Check}
              onClick={() => {
                updateLeaveStatus(leave.id, "Approved");
                showToast(
                  "Leave Approved",
                  `Leave application for ${leave.applicantName} approved.`,
                  "success",
                  {
                    label: "Undo",
                    onUndo: () => updateLeaveStatus(leave.id, "Pending"),
                  }
                );
              }}
            >
              Approve
            </Button>
            <Button
              variant="secondary"
              size="xs"
              icon={X}
              onClick={() => setLeaveToReject(leave)}
            >
              Reject
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Operations" }, { label: "Leave & Absence Approvals" }]}
          title="Leave & Absence Approvals"
          subtitle="Faculty duty leaves, medical concessions, student OD requests, and HOD sanctions."
          meta={<Badge variant="brand">Dean Student Welfare &amp; HOD Office</Badge>}
          actions={
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsApplyModalOpen(true)}
              icon={Plus}
            >
              Apply for Leave
            </Button>
          }
        />
      </StaggerItem>

      <StaggerItem>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            variant="compact"
            label="Total Applications"
            value={<CountUpNumber value={leaves.length} />}
            trend={{ label: "Current semester", tone: "neutral" }}
          />
          <StatCard
            variant="compact"
            label="Pending Review"
            value={<CountUpNumber value={pendingCount} />}
            trend={{ label: "Action required", tone: "warning" }}
          />
          <StatCard
            variant="compact"
            label="Sanctioned"
            value={<CountUpNumber value={approvedCount} />}
            trend={{ label: "Processed", tone: "success" }}
          />
          <StatCard
            variant="compact"
            label="Average Turnaround"
            value="4.2 Hrs"
            trend={{ label: "Fast-track office SLA", tone: "brand" }}
          />
        </div>
      </StaggerItem>

      <StaggerItem className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Tabs
            items={[
              { id: "All", label: "All", count: leaves.length },
              { id: "Pending", label: "Pending", count: pendingCount },
              { id: "Approved", label: "Approved", count: approvedCount },
              {
                id: "Rejected",
                label: "Rejected",
                count: leaves.filter((l) => l.status === "Rejected").length,
              },
            ]}
            activeId={activeFilter}
            onChange={setActiveFilter}
            layoutId="leaves-status-tabs"
          />

          <div className="inline-flex rounded-[8px] border border-border-subtle bg-surface-subtle p-0.5 text-xs self-start sm:self-auto">
            {(["All", "Faculty", "Student"] as const).map((ap) => (
              <button
                key={ap}
                type="button"
                onClick={() => setApplicantFilter(ap)}
                className={`px-2.5 py-1 font-medium rounded-[6px] transition-colors whitespace-nowrap ${applicantFilter === ap
                  ? "bg-surface text-brand-700 shadow-card font-semibold"
                  : "text-neutral-600 hover:text-neutral-900"
                  }`}
              >
                {ap}
              </button>
            ))}
          </div>
        </div>

        <DataTable
          data={filteredLeaves}
          columns={columns}
          keyExtractor={(l) => l.id}
          emptyTitle="No leave requests match filter"
          emptyDescription="Switch status tab or applicant category to inspect other requests."
          searchPlaceholder="Search applicant or reason..."
          searchFilter={(l, q) =>
            l.applicantName.toLowerCase().includes(q) ||
            l.reason.toLowerCase().includes(q) ||
            l.leaveType.toLowerCase().includes(q)
          }
        />
      </StaggerItem>

      {/* Apply Leave Modal */}
      {isApplyModalOpen && (
        <Modal
          isOpen={isApplyModalOpen}
          onClose={() => setIsApplyModalOpen(false)}
          title="Submit Leave Application"
          size="md"
        >
          <form onSubmit={handleApplySubmit} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Applicant Category">
                <select
                  value={formData.applicantType}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      applicantType: e.target.value as "Faculty" | "Student",
                    })
                  }
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs bg-surface text-neutral-900 outline-none focus:border-brand-600"
                >
                  <option value="Faculty">Teaching Faculty</option>
                  <option value="Student">Enrolled Student</option>
                </select>
              </FormField>

              <FormField label="Leave Type">
                <select
                  value={formData.leaveType}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      leaveType: e.target.value as LeaveItem["leaveType"],
                    })
                  }
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs bg-surface text-neutral-900 outline-none focus:border-brand-600"
                >
                  <option value="Casual Leave">Casual Leave (CL)</option>
                  <option value="On Duty">Duty Leave / On Duty (OD)</option>
                  <option value="Medical Leave">Medical Leave (ML)</option>
                  <option value="Academic Leave">Academic Leave (AL)</option>
                </select>
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Start Date" required>
                <input
                  type="date"
                  required
                  value={formData.startDate}
                  onChange={(e) => {
                    setFormData({ ...formData, startDate: e.target.value });
                    setDateError(undefined);
                  }}
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
                />
              </FormField>

              <FormField label="End Date" required error={dateError}>
                <input
                  type="date"
                  required
                  value={formData.endDate}
                  onChange={(e) => {
                    setFormData({ ...formData, endDate: e.target.value });
                    setDateError(undefined);
                  }}
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
                />
              </FormField>
            </div>

            <FormField label="Reason for Absence" required>
              <textarea
                rows={3}
                required
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                placeholder="Specify purpose of leave, academic duties arrangement, or medical condition..."
                className="w-full p-2.5 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
              />
            </FormField>

            <div className="pt-3 flex items-center justify-end gap-2 border-t border-border-subtle">
              <Button
                variant="secondary"
                size="sm"
                type="button"
                onClick={() => setIsApplyModalOpen(false)}
              >
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit">
                Submit Application
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Reject Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(leaveToReject)}
        onClose={() => setLeaveToReject(null)}
        title="Reject Leave Application"
        description={
          leaveToReject && (
            <p>
              Are you sure you want to reject the leave application for{" "}
              <strong>{leaveToReject.applicantName}</strong> ({leaveToReject.leaveType},{" "}
              {formatShortDate(leaveToReject.startDate)} – {formatShortDate(leaveToReject.endDate)}
              )? This will record the absence as unexcused.
            </p>
          )
        }
        confirmLabel="Reject Leave"
        isDestructive
        onConfirm={() => {
          if (leaveToReject) {
            updateLeaveStatus(leaveToReject.id, "Rejected");
            showToast(
              "Leave Rejected",
              `Application for ${leaveToReject.applicantName} marked as rejected.`,
              "warning"
            );
            setLeaveToReject(null);
          }
        }}
      />
    </StaggerGroup>
  );
}
