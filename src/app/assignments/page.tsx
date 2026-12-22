"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Plus,
  Calendar,
  FileText,
  Upload,
  CheckCircle2,
  Check,
  LayoutGrid,
  List,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { AssignmentItem } from "@/lib/data/cse-demo-data";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { Drawer } from "@/components/ui/Drawer";
import { Modal } from "@/components/ui/Modal";
import { FormField } from "@/components/ui/FormField";
import { EmptyState } from "@/components/ui/EmptyState";
import { Tabs } from "@/components/ui/Tabs";
import { Avatar } from "@/components/ui/Avatar";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";
import { formatShortDate } from "@/lib/tokens";
import { MOTION_DISTANCES, MOTION_SPRINGS, MOTION_TRANSITIONS } from "@/lib/motion";

type GroupBucket = "Due Soon" | "Submitted" | "Graded";

export default function AssignmentsPage() {
  const {
    authUser,
    assignments: contextAssignments,
    subjects,
    studentList,
    activePortal,
    showToast,
  } = useDepartment();

  const prefersReduced = useReducedMotion();
  const [createdAssignments, setCreatedAssignments] = useState<AssignmentItem[]>([]);
  const [savedGradeStudentId, setSavedGradeStudentId] = useState<string | null>(null);
  const assignmentList = useMemo(
    () => [...createdAssignments, ...contextAssignments],
    [createdAssignments, contextAssignments]
  );

  const [selectedAssignment, setSelectedAssignment] = useState<AssignmentItem | null>(null);
  const [submittedIds, setSubmittedIds] = useState<Record<string, boolean>>({});
  const [submissionLink, setSubmissionLink] = useState("");
  const [layoutMode, setLayoutMode] = useState<"kanban" | "list">("kanban");
  const [activeBucketTab, setActiveBucketTab] = useState<string>("All");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    subjectCode: subjects[0]?.code || "",
    subjectName: subjects[0]?.name || "",
    facultyName: authUser?.name || "",
    dueDate: new Date().toISOString().slice(0, 10),
    maxMarks: 20,
    submittedCount: 0,
    totalStudents: studentList.length,
    status: "Active" as AssignmentItem["status"],
    description: "",
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) return;
    setCreatedAssignments((prev) => [
      { ...formData, id: `asg-${Date.now()}` },
      ...prev,
    ]);
    showToast("Assignment Published", `${formData.title} added.`);
    setIsAddModalOpen(false);
    setFormData({
      title: "",
      subjectCode: subjects[0]?.code || "",
      subjectName: subjects[0]?.name || "",
      facultyName: authUser?.name || "",
      dueDate: new Date().toISOString().slice(0, 10),
      maxMarks: 20,
      submittedCount: 0,
      totalStudents: studentList.length,
      status: "Active",
      description: "",
    });
  };

  const getBucket = (a: AssignmentItem): GroupBucket => {
    if (a.status === "Completed") return "Graded";
    if (submittedIds[a.id] || a.status === "Grading") return "Submitted";
    return "Due Soon";
  };

  const buckets = useMemo(() => {
    const groups: Record<GroupBucket, AssignmentItem[]> = {
      "Due Soon": [],
      Submitted: [],
      Graded: [],
    };
    assignmentList.forEach((a) => {
      groups[getBucket(a)].push(a);
    });
    return groups;
  }, [assignmentList, submittedIds]);

  const filteredList = useMemo(() => {
    if (activeBucketTab === "All") return assignmentList;
    return assignmentList.filter((a) => getBucket(a) === activeBucketTab);
  }, [assignmentList, activeBucketTab, submittedIds]);

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;
    setSubmittedIds((prev) => ({ ...prev, [selectedAssignment.id]: true }));
    showToast(
      "Assignment Submitted",
      `${selectedAssignment.title} submitted for faculty evaluation.`,
      "success"
    );
    setSubmissionLink("");
    setSelectedAssignment(null);
  };

  const renderAssignmentCard = (asg: AssignmentItem) => {
    const submissionRate = Math.round(
      ((asg.submittedCount + (submittedIds[asg.id] ? 1 : 0)) / Math.max(asg.totalStudents, 1)) * 100
    );
    const bucket = getBucket(asg);

    return (
      <motion.div
        key={asg.id}
        layout={!prefersReduced}
        initial={prefersReduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={prefersReduced ? undefined : { opacity: 0, scale: 0.97 }}
        whileHover={prefersReduced ? undefined : { y: MOTION_DISTANCES.hoverCardY }}
        whileTap={prefersReduced ? undefined : { scale: 0.99 }}
        transition={MOTION_SPRINGS.snappy}
        onClick={() => setSelectedAssignment(asg)}
        className="bento-card p-4 bg-surface hover:border-brand-500/70 hover:shadow-elevated transition-[border-color,box-shadow] duration-150 cursor-pointer flex flex-col justify-between gap-3"
      >
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-brand-700">
              {asg.subjectCode}
            </span>
            <StatusDot
              variant={
                bucket === "Graded" ? "success" : bucket === "Submitted" ? "info" : "warning"
              }
              label={bucket === "Due Soon" ? asg.status : bucket}
            />
          </div>
          <h3 className="font-semibold text-sm text-neutral-900 line-clamp-2">{asg.title}</h3>
          <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
            {asg.description}
          </p>
        </div>

        <div className="pt-3 border-t border-border-subtle space-y-2 text-xs">
          <div className="flex items-center justify-between text-neutral-600 tabular-nums">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-neutral-400" strokeWidth={1.6} />
              <span>Due: {formatShortDate(asg.dueDate)}</span>
            </span>
            <span className="font-mono font-semibold text-neutral-800">{asg.maxMarks} Marks</span>
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] text-neutral-500 mb-1 tabular-nums">
              <span>Cohort submissions</span>
              <span className="font-mono font-semibold text-brand-700">
                {asg.submittedCount}/{asg.totalStudents} ({submissionRate}%)
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-neutral-100 overflow-hidden">
              <div
                className="h-full bg-brand-600 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, submissionRate)}%` }}
              />
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Learning" }, { label: "Course Assignments" }]}
          title="Course Assignments"
          subtitle="Lab exercise problem sets, deadline tracking, submission portal, and evaluation queue."
          meta={<Badge variant="brand">Odd Semester 2026–27</Badge>}
          actions={
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-[8px] border border-border-subtle bg-surface-subtle p-0.5">
                <button
                  type="button"
                  onClick={() => setLayoutMode("kanban")}
                  aria-label="Grouped Board View"
                  className={`p-1.5 rounded-[6px] transition-colors ${
                    layoutMode === "kanban"
                      ? "bg-surface text-brand-700 shadow-card"
                      : "text-neutral-500 hover:text-neutral-800"
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setLayoutMode("list")}
                  aria-label="List View"
                  className={`p-1.5 rounded-[6px] transition-colors ${
                    layoutMode === "list"
                      ? "bg-surface text-brand-700 shadow-card"
                      : "text-neutral-500 hover:text-neutral-800"
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>

              {activePortal !== "Student" && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsAddModalOpen(true)}
                  icon={Plus}
                >
                  Create Assignment
                </Button>
              )}
            </div>
          }
        />
      </StaggerItem>

      {assignmentList.length === 0 ? (
        <StaggerItem>
          <EmptyState
            icon={FileText}
            title="No assignments posted"
            description="There are no coursework problem sets assigned yet."
          />
        </StaggerItem>
      ) : layoutMode === "kanban" ? (
        <StaggerItem>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
            {(["Due Soon", "Submitted", "Graded"] as GroupBucket[]).map((bucket) => {
              const items = buckets[bucket];
              const dotVariant =
                bucket === "Graded" ? "success" : bucket === "Submitted" ? "info" : "warning";
              return (
                <div
                  key={bucket}
                  className="rounded-[14px] bg-surface-subtle border border-border-subtle p-3.5 space-y-3"
                >
                  <div className="px-1 flex items-center justify-between">
                    <StatusDot variant={dotVariant} label={bucket} />
                    <Badge variant="neutral" size="sm">
                      {items.length}
                    </Badge>
                  </div>

                  {items.length === 0 ? (
                    <div className="rounded-[10px] border border-dashed border-neutral-300 bg-surface/60 p-6 text-center text-xs text-neutral-500">
                      No assignments in {bucket.toLowerCase()}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <AnimatePresence initial={false} mode="popLayout">
                        {items.map(renderAssignmentCard)}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </StaggerItem>
      ) : (
        <StaggerItem className="space-y-4">
          <Tabs
            items={[
              { id: "All", label: "All Assignments", count: assignmentList.length },
              { id: "Due Soon", label: "Due Soon", count: buckets["Due Soon"].length },
              { id: "Submitted", label: "Submitted", count: buckets.Submitted.length },
              { id: "Graded", label: "Graded", count: buckets.Graded.length },
            ]}
            activeId={activeBucketTab}
            onChange={setActiveBucketTab}
            layoutId="assignments-filter-tabs"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredList.map(renderAssignmentCard)}
          </div>
        </StaggerItem>
      )}

      {/* Detail / Grading / Submission Drawer */}
      <Drawer
        isOpen={Boolean(selectedAssignment)}
        onClose={() => setSelectedAssignment(null)}
        title={selectedAssignment ? selectedAssignment.title : "Assignment"}
        subtitle={
          selectedAssignment
            ? `${selectedAssignment.subjectCode} · Due ${formatShortDate(selectedAssignment.dueDate)} · ${selectedAssignment.maxMarks} Marks`
            : undefined
        }
        width="lg"
        footer={
          selectedAssignment &&
          activePortal !== "Student" && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setSelectedAssignment(null);
                showToast("Grades Saved", "Submissions and scores recorded to gradebook.");
              }}
            >
              Save Grading
            </Button>
          )
        }
      >
        {selectedAssignment && (
          <div className="space-y-5 text-xs text-neutral-800">
            <div>
              <h4 className="overline-label mb-1.5">Assignment Brief</h4>
              <p className="p-3.5 rounded-[10px] bg-surface-subtle border border-border-subtle text-neutral-700 leading-relaxed">
                {selectedAssignment.description}
              </p>
            </div>

            {activePortal === "Student" ? (
              submittedIds[selectedAssignment.id] ||
              selectedAssignment.status !== "Active" ? (
                <div className="p-4 rounded-[10px] bg-success-bg/70 border border-success-border flex items-center gap-3 text-success">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <div>
                    <p className="font-semibold">Work submitted</p>
                    <p className="text-[11px]">
                      Recorded for {selectedAssignment.facultyName}&apos;s evaluation queue.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleStudentSubmit} className="space-y-3 pt-2 border-t border-border-subtle">
                  <FormField
                    label="Repository / Solution URL or Lab Note"
                    required
                    hint="Paste your GitHub repo URL, Google Drive PDF link, or execution summary."
                  >
                    <input
                      type="text"
                      required
                      value={submissionLink}
                      onChange={(e) => setSubmissionLink(e.target.value)}
                      placeholder="https://github.com/username/repository"
                      className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs font-mono focus:border-brand-600 focus:shadow-[var(--focus-ring)] outline-none"
                    />
                  </FormField>
                  <Button variant="primary" size="sm" type="submit" icon={Upload}>
                    Submit Work for Grading
                  </Button>
                </form>
              )
            ) : (
              <div>
                <h4 className="overline-label mb-2.5">
                  Student Submissions ({selectedAssignment.submittedCount} Submitted)
                </h4>
                <div className="divide-y divide-border-subtle rounded-[10px] border border-border-subtle bg-surface overflow-hidden">
                  {studentList.slice(0, 6).map((s, idx) => (
                    <div
                      key={s.id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar src={s.avatar} name={s.name} size="xs" shape="control" />
                        <div className="min-w-0">
                          <p className="font-medium text-neutral-900 truncate">{s.name}</p>
                          <p className="text-[11px] text-neutral-500 font-mono">
                            {s.usn} · Submitted on time
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {savedGradeStudentId === s.id && (
                          <Check className="w-3.5 h-3.5 text-success animate-fade-in" strokeWidth={2.2} />
                        )}
                        <input
                          type="number"
                          defaultValue={Math.max(12, selectedAssignment.maxMarks - idx)}
                          max={selectedAssignment.maxMarks}
                          min={0}
                          onChange={() => {
                            setSavedGradeStudentId(s.id);
                            setTimeout(() => {
                              setSavedGradeStudentId((prev) => (prev === s.id ? null : prev));
                            }, 900);
                          }}
                          className="w-16 h-8 px-2 text-xs font-mono font-semibold text-center text-neutral-900 border border-neutral-300 rounded-[6px] bg-surface tabular-nums outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] transition-[border-color,box-shadow] duration-150"
                        />
                        <span className="text-neutral-500 font-mono text-[11px]">
                          /{selectedAssignment.maxMarks}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Drawer>

      {/* Add Assignment Modal */}
      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Create New Course Assignment"
          size="md"
        >
          <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
            <FormField label="Assignment Title" required>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Lab Exercise 4: Buffer Pool Management"
                className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Course">
                <select
                  value={formData.subjectCode}
                  onChange={(e) => {
                    const code = e.target.value;
                    const sub = subjects.find((s) => s.code === code);
                    setFormData({
                      ...formData,
                      subjectCode: code,
                      subjectName: sub?.name || "",
                      facultyName: sub?.facultyName || formData.facultyName,
                    });
                  }}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs bg-surface text-neutral-900 outline-none focus:border-brand-600"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.code}>
                      {s.code}: {s.name}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Due Date">
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
                />
              </FormField>
            </div>

            <FormField label="Maximum Marks">
              <input
                type="number"
                min={5}
                max={100}
                value={formData.maxMarks}
                onChange={(e) => setFormData({ ...formData, maxMarks: Number(e.target.value) })}
                className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
              />
            </FormField>

            <FormField label="Instructions / Problem Description">
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter assignment problem statement and evaluation rubric..."
                className="w-full p-2.5 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
              />
            </FormField>

            <div className="pt-3 flex items-center justify-end gap-2 border-t border-border-subtle">
              <Button
                variant="secondary"
                size="sm"
                type="button"
                onClick={() => setIsAddModalOpen(false)}
              >
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit">
                Save Assignment
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </StaggerGroup>
  );
}
