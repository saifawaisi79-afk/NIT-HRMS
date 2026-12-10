"use client";

import React, { useState } from "react";
import {
  CalendarOff,
  Plus,
  CheckCircle,
  XCircle,
  Clock,
  Filter,
  FileText,
  User,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { LeaveItem } from "@/lib/data/cse-demo-data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export default function LeavesPage() {
  const { leaves, applyLeave, updateLeaveStatus, activePortal, showToast } = useDepartment();
  const [leaveToReject, setLeaveToReject] = useState<LeaveItem | null>(null);

  const [activeFilter, setActiveFilter] = useState<"All" | "Pending" | "Approved" | "Rejected">("All");
  const [applicantFilter, setApplicantFilter] = useState<"All" | "Faculty" | "Student">("All");
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);

  // Apply Form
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

  const filteredLeaves = leaves.filter((l) => {
    const matchStatus = activeFilter === "All" || l.status === activeFilter;
    const matchType = applicantFilter === "All" || l.applicantType === applicantFilter;
    return matchStatus && matchType;
  });

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.reason) return;
    applyLeave(formData);
    setIsApplyModalOpen(false);
    setFormData({
      applicantType: "Faculty",
      applicantName: "Dr. Priya Sharma",
      applicantId: "fac-2",
      applicantRoleOrUsn: "Professor",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
      leaveType: "Casual Leave",
      startDate: "2026-09-18",
      endDate: "2026-09-19",
      days: 2,
      reason: "",
    });
  };

  const pendingCount = leaves.filter((l) => l.status === "Pending").length;
  const approvedCount = leaves.filter((l) => l.status === "Approved").length;

  return (
    <div className="space-y-5 animate-fade-in text-slate-800">
      <Breadcrumbs items={[{ label: "Operations" }, { label: "Leave & Absence Approvals", href: "/leaves" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Leave &amp; Absence Approvals
            </h1>
            <Badge variant="brand">Dean Student Welfare &amp; HOD Office</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Faculty duty leaves, medical concessions, student sports OD sanctions, and approval workflows
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setIsApplyModalOpen(true)}
          leftIcon={<Plus className="w-3.5 h-3.5" />}
        >
          Apply for Leave
        </Button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Total Applications</span>
          <p className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">{leaves.length}</p>
          <span className="text-[10px] text-slate-500">Current Semester</span>
        </div>
        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-amber-800 uppercase">Pending Review</span>
          <p className="text-xl font-bold text-amber-800 mt-0.5 tabular-nums">{pendingCount}</p>
          <span className="text-[10px] text-amber-700 font-medium">Action required</span>
        </div>
        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-emerald-800 uppercase">Sanctioned</span>
          <p className="text-xl font-bold text-emerald-800 mt-0.5 tabular-nums">{approvedCount}</p>
          <span className="text-[10px] text-emerald-700 font-medium">Processed</span>
        </div>
        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Average Turnaround</span>
          <p className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">4.2 Hrs</p>
          <span className="text-[10px] text-slate-500">Fast track processing</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg bg-white border border-slate-200">
        <div className="flex items-center gap-1">
          {(["All", "Pending", "Approved", "Rejected"] as const).map((st) => (
            <button
              key={st}
              onClick={() => setActiveFilter(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition ${
                activeFilter === st
                  ? "bg-brand-50 text-brand-700 font-medium border border-brand-200"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="inline-flex rounded-md border border-slate-200 bg-slate-100 p-0.5 text-xs">
          {(["All", "Faculty", "Student"] as const).map((ap) => (
            <button
              key={ap}
              onClick={() => setApplicantFilter(ap)}
              className={`px-2.5 py-1 font-medium rounded transition ${
                applicantFilter === ap
                  ? "bg-white text-slate-900 shadow-subtle"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {ap}
            </button>
          ))}
        </div>
      </div>

      {/* Leave Requests Table */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Applicant</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Leave Type</th>
                <th className="py-2.5 px-3">Dates &amp; Duration</th>
                <th className="py-2.5 px-3">Reason</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLeaves.map((leave) => {
                const isPending = leave.status === "Pending";
                return (
                  <tr key={leave.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={leave.avatar}
                          alt={leave.applicantName}
                          className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-200"
                        />
                        <div>
                          <p className="font-semibold text-slate-900">{leave.applicantName}</p>
                          <p className="text-[10px] text-slate-500 font-mono">{leave.applicantRoleOrUsn}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-2.5 px-3 font-medium text-slate-700">{leave.applicantType}</td>

                    <td className="py-2.5 px-3">
                      <Badge variant="neutral">{leave.leaveType}</Badge>
                    </td>

                    <td className="py-2.5 px-3 text-slate-600">
                      <p className="font-medium text-slate-800">
                        {leave.startDate} to {leave.endDate}
                      </p>
                      <p className="text-[10px] text-slate-400 tabular-nums">
                        {leave.days} Day{leave.days > 1 ? "s" : ""}
                      </p>
                    </td>

                    <td className="py-2.5 px-3 max-w-xs text-slate-600">
                      <p className="line-clamp-2">{leave.reason}</p>
                      {leave.approverRemarks && (
                        <p className="text-[10px] text-emerald-700 font-medium mt-0.5">
                          Remark: {leave.approverRemarks}
                        </p>
                      )}
                    </td>

                    <td className="py-2.5 px-3">
                      <Badge
                        variant={
                          leave.status === "Approved"
                            ? "success"
                            : leave.status === "Rejected"
                            ? "danger"
                            : "warning"
                        }
                        dot
                      >
                        {leave.status}
                      </Badge>
                    </td>

                    <td className="py-2.5 px-3 text-right">
                      {isPending ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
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
                            className="px-2 py-1 text-xs font-medium rounded bg-emerald-700 hover:bg-emerald-800 text-white transition"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => setLeaveToReject(leave)}
                            className="px-2 py-1 text-xs font-medium rounded border border-slate-200 hover:bg-slate-100 text-slate-700 transition"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">Processed</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredLeaves.length === 0 && (
          <EmptyState
            icon={CalendarOff}
            title="No leave requests match filter"
            description="Switch status tab or applicant category to inspect other requests."
          />
        )}
      </div>

      {/* Apply Leave Modal */}
      {isApplyModalOpen && (
        <Modal
          isOpen={isApplyModalOpen}
          onClose={() => setIsApplyModalOpen(false)}
          title="Submit Leave Application"
          size="md"
        >
          <form onSubmit={handleApplySubmit} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Applicant Category</label>
                <select
                  value={formData.applicantType}
                  onChange={(e) => setFormData({ ...formData, applicantType: e.target.value as any })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs bg-white outline-none focus:border-slate-500"
                >
                  <option value="Faculty">Teaching Faculty</option>
                  <option value="Student">Enrolled Student</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Leave Type</label>
                <select
                  value={formData.leaveType}
                  onChange={(e) => setFormData({ ...formData, leaveType: e.target.value as any })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs bg-white outline-none focus:border-slate-500"
                >
                  <option value="Casual Leave">Casual Leave (CL)</option>
                  <option value="Duty Leave (OD)">Duty Leave / On Duty (OD)</option>
                  <option value="Medical Leave">Medical Leave (ML)</option>
                  <option value="Earned Leave">Earned Leave (EL)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Start Date</label>
                <input
                  type="date"
                  required
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">End Date</label>
                <input
                  type="date"
                  required
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1">Reason for Absence</label>
              <textarea
                rows={3}
                required
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                placeholder="Specify purpose of leave, academic duties arrangement, or medical condition..."
                className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
              />
            </div>

            <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-200">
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
        isOpen={!!leaveToReject}
        onClose={() => setLeaveToReject(null)}
        title="Reject Leave Application"
        description={
          leaveToReject && (
            <p>
              Are you sure you want to reject the leave application for{" "}
              <strong>{leaveToReject.applicantName}</strong> ({leaveToReject.leaveType},{" "}
              {leaveToReject.startDate} to {leaveToReject.endDate})? This will record the absence as unexcused.
            </p>
          )
        }
        confirmLabel="Reject Leave"
        isDestructive={true}
        onConfirm={() => {
          if (leaveToReject) {
            updateLeaveStatus(leaveToReject.id, "Rejected");
            showToast("Leave Rejected", `Application for ${leaveToReject.applicantName} marked as rejected.`, "warning");
            setLeaveToReject(null);
          }
        }}
      />
    </div>
  );
}
