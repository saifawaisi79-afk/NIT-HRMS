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
    <div className="space-y-5 animate-fade-in text-slate-800">
      <Breadcrumbs items={[{ label: "Academics" }, { label: "Assignments & Submissions", href: "/assignments" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Course Assignments
            </h1>
            <Badge variant="brand">Academic Term Even 2026</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Lab exercise problem sets, programming tasks, deadline tracking, and grading queue
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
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
              className="p-4 rounded-lg bg-white border border-slate-200 hover:border-slate-300 transition cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-brand">
                    {asg.subjectCode}
                  </span>
                  <Badge variant={asg.status === "Active" ? "success" : "neutral"}>
                    {asg.status}
                  </Badge>
                </div>

                <h3 className="font-bold text-sm text-slate-900 mt-2 line-clamp-2">{asg.title}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{asg.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Due: {asg.dueDate}
                  </span>
                  <span className="font-semibold text-slate-800 tabular-nums">{asg.maxMarks} Marks</span>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[10px] font-medium text-slate-500 mb-1">
                    <span>Submissions</span>
                    <span className="font-bold text-brand tabular-nums">
                      {asg.submittedCount} / {asg.totalStudents} ({submissionRate}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-brand rounded-full transition-all duration-300"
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
          <div className="space-y-4 text-xs text-slate-800">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <span className="font-mono font-bold text-brand">{selectedAssignment.subjectCode}</span>
              <span className="text-slate-500">Max Score: {selectedAssignment.maxMarks} Marks • Due {selectedAssignment.dueDate}</span>
            </div>

            <div>
              <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider mb-1">
                Assignment Instructions
              </h4>
              <p className="p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-700 leading-relaxed">
                {selectedAssignment.description}
              </p>
            </div>

            {/* Student Submissions List */}
            <div>
              <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider mb-2">
                Student Submissions ({selectedAssignment.submittedCount} Submitted)
              </h4>
              <div className="space-y-1.5">
                {studentList.slice(0, 5).map((s, idx) => (
                  <div
                    key={s.id}
                    className="p-2.5 rounded border border-slate-200 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <img src={s.avatar} alt={s.name} className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-200" />
                      <div>
                        <p className="font-semibold text-slate-900">{s.name}</p>
                        <p className="text-[10px] text-slate-500 font-mono">
                          {s.usn} • Submitted on time
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-500 text-[11px]">Score:</span>
                      <input
                        type="number"
                        defaultValue={18 - idx}
                        max={selectedAssignment.maxMarks}
                        className="w-14 px-2 py-1 text-xs font-semibold text-center border border-slate-200 rounded bg-slate-50 tabular-nums outline-none focus:border-slate-500"
                      />
                      <span className="text-slate-500">/{selectedAssignment.maxMarks}</span>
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
              <label className="block text-slate-700 font-medium mb-1">Assignment Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Lab Exercise 4: Buffer Pool Management"
                className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Course</label>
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
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs bg-white outline-none focus:border-slate-500"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.code}>{s.code}: {s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Due Date</label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1">Maximum Marks</label>
              <input
                type="number"
                min={5}
                max={100}
                value={formData.maxMarks}
                onChange={(e) => setFormData({ ...formData, maxMarks: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1">Instructions / Problem Description</label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter assignment problem statement and evaluation rubric..."
                className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
              />
            </div>

            <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-200">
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
