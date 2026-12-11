"use client";

import React, { useState } from "react";
import {
  FileText,
  Plus,
  Calendar,
  CheckCircle,
  Clock,
  Search,
  BookOpen,
  X,
  Users,
  Upload,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { AssignmentItem } from "@/lib/data/cse-demo-data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { Avatar } from "@/components/ui/Avatar";

export default function AssignmentsPage() {
  const { assignments, subjects, studentList, showToast } = useDepartment();

  const [assignmentList, setAssignmentList] = useState(assignments);
  const [selectedAssignment, setSelectedAssignment] = useState<AssignmentItem | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New assignment form
  const [formData, setFormData] = useState({
    title: "",
    subjectCode: "CS501",
    subjectName: "Database Management Systems",
    facultyName: "Dr. Priya Sharma",
    dueDate: "2026-09-25",
    maxMarks: 20,
    description: "",
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) return;

    const newAssignment: AssignmentItem = {
      ...formData,
      id: `asg-${Date.now()}`,
      submittedCount: 0,
      totalStudents: 62,
      status: "Active",
    };

    setAssignmentList([newAssignment, ...assignmentList]);
    setIsAddModalOpen(false);
    showToast("Assignment Published", `"${formData.title}" assigned to 5th Semester.`);
  };

  return (
    <div className="space-y-5 animate-fade-in text-neutral-800">
      <Breadcrumbs items={[{ label: "Academics" }, { label: "Assignments & Submissions", href: "/assignments" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="page-title">
              Course Assignments
            </h1>
            <Badge variant="brand">Academic Term Even 2026</Badge>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            Lab exercise problem sets, programming tasks, deadline tracking, and grading queue
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          className="self-start sm:self-auto shrink-0"
          onClick={() => setIsAddModalOpen(true)}
          leftIcon={<Plus className="w-3.5 h-3.5" />}
        >
          Create Assignment
        </Button>
      </div>

      {/* Grid of assignments */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {assignmentList.map((asg) => {
          const submissionRate = Math.round((asg.submittedCount / asg.totalStudents) * 100);
          return (
            <div
              key={asg.id}
              onClick={() => setSelectedAssignment(asg)}
              className="p-4 rounded-[10px] bg-surface border border-neutral-200 hover:border-brand-500 transition-colors cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-brand-700">
                    {asg.subjectCode}
                  </span>
                  <Badge variant={asg.status === "Active" ? "success" : "neutral"}>
                    {asg.status}
                  </Badge>
                </div>

                <h3 className="font-semibold text-sm text-neutral-900 mt-2 line-clamp-2">{asg.title}</h3>
                <p className="text-xs text-neutral-500 mt-1 line-clamp-2 leading-relaxed">{asg.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-neutral-200 space-y-2 text-xs">
                <div className="flex items-center justify-between text-neutral-600">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-neutral-400" strokeWidth={1.5} />
                    Due: <span className="font-mono text-[11px]">{asg.dueDate}</span>
                  </span>
                  <span className="font-semibold font-mono text-neutral-800 tabular-nums">{asg.maxMarks} Marks</span>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] font-medium text-neutral-500 mb-1">
                    <span>Submissions</span>
                    <span className="font-mono font-semibold text-brand-700 tabular-nums">
                      {asg.submittedCount} / {asg.totalStudents} ({submissionRate}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-neutral-100 overflow-hidden">
                    <div
                      className="h-full bg-brand-600 rounded-full transition-all duration-300"
                      style={{ width: `${submissionRate}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {assignmentList.length === 0 && (
        <EmptyState
          icon={FileText}
          title="No assignments due"
          description="There are no assignments posted for this section."
          actionLabel="View Past Submissions"
          onAction={() => {}}
        />
      )}

      {/* Submissions & Grading Modal */}
      {selectedAssignment && (
        <Modal
          isOpen={!!selectedAssignment}
          onClose={() => setSelectedAssignment(null)}
          title={`Assignment: ${selectedAssignment.title}`}
          size="lg"
          footer={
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
          }
        >
          <div className="space-y-4 text-xs text-neutral-800">
            <div className="flex items-center justify-between pb-2.5 border-b border-neutral-200">
              <span className="font-mono font-semibold text-brand-700">{selectedAssignment.subjectCode}</span>
              <span className="text-neutral-500 font-mono">Max Score: {selectedAssignment.maxMarks} Marks • Due {selectedAssignment.dueDate}</span>
            </div>

            <div>
              <h4 className="overline-label mb-1.5">
                Assignment Instructions
              </h4>
              <p className="p-3 rounded-[6px] bg-surface-subtle border border-neutral-200 text-neutral-700 leading-relaxed">
                {selectedAssignment.description}
              </p>
            </div>

            {/* Student Submissions List */}
            <div>
              <h4 className="overline-label mb-2">
                Student Submissions ({selectedAssignment.submittedCount} Submitted)
              </h4>
              <div className="space-y-1.5">
                {studentList.slice(0, 5).map((s, idx) => (
                  <div
                    key={s.id}
                    className="p-2.5 rounded-[6px] border border-neutral-200 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <Avatar src={s.avatar} name={s.name} size="sm" shape="control" />
                      <div>
                        <p className="font-medium text-neutral-900">{s.name}</p>
                        <p className="text-[11px] text-neutral-500 font-mono">
                          {s.usn} • Submitted on time
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-neutral-500 text-[11px]">Score:</span>
                      <input
                        type="number"
                        defaultValue={18 - idx}
                        max={selectedAssignment.maxMarks}
                        className="w-16 h-8 px-2 text-xs font-mono font-semibold text-center text-neutral-900 border border-neutral-300 rounded-[6px] bg-surface tabular-nums outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                      />
                      <span className="text-neutral-500 font-mono">/{selectedAssignment.maxMarks}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Assignment Modal */}
      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Create New Course Assignment"
          size="md"
        >
          <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-neutral-700 font-medium mb-1">Assignment Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Lab Exercise 4: Buffer Pool Management"
                className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Course</label>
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
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[6px] text-xs bg-surface text-neutral-900 outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.code}>{s.code}: {s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Due Date</label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-neutral-700 font-medium mb-1">Maximum Marks</label>
              <input
                type="number"
                min={5}
                max={100}
                value={formData.maxMarks}
                onChange={(e) => setFormData({ ...formData, maxMarks: Number(e.target.value) })}
                className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
              />
            </div>

            <div>
              <label className="block text-neutral-700 font-medium mb-1">Instructions / Problem Description</label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter assignment problem statement and evaluation rubric..."
                className="w-full p-2.5 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
              />
            </div>

            <div className="pt-3 flex items-center justify-end gap-2 border-t border-neutral-200">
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
    </div>
  );
}
