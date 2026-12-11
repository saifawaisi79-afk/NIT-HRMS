"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Plus,
  Search,
  User,
  CheckCircle,
  Clock,
  Layers,
  Award,
  Users,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { SubjectCourse } from "@/lib/data/cse-demo-data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";

export default function SubjectsPage() {
  const { subjects, addSubject, facultyList } = useDepartment();

  const [selectedSem, setSelectedSem] = useState<number | "All">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<SubjectCourse | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    code: "",
    name: "",
    credits: 4,
    semester: 5,
    type: "Theory" as SubjectCourse["type"],
    facultyName: "Dr. Priya Sharma",
    facultyId: "fac-2",
    syllabusCompletion: 0,
    enrolledStudentsCount: 186,
    description: "",
  });

  const filteredSubjects = subjects.filter((s) => {
    const matchSem = selectedSem === "All" || s.semester === selectedSem;
    const matchQuery =
      !searchQuery ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.facultyName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSem && matchQuery;
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code || !formData.name) return;
    addSubject(formData);
    setIsAddModalOpen(false);
    setFormData({
      code: "",
      name: "",
      credits: 4,
      semester: 5,
      type: "Theory",
      facultyName: "Dr. Priya Sharma",
      facultyId: "fac-2",
      syllabusCompletion: 0,
      enrolledStudentsCount: 186,
      description: "",
    });
  };

  return (
    <div className="space-y-5 animate-fade-in text-neutral-800">
      <Breadcrumbs items={[{ label: "Academics" }, { label: "Curriculum & Courses", href: "/subjects" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="page-title">
              Curriculum &amp; Course Catalog
            </h1>
            <Badge variant="brand">B.Tech Computer Science &amp; Engineering</Badge>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            Syllabus breakdown, instructional credits, module coverage, and faculty assignments
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          className="self-start sm:self-auto shrink-0"
          onClick={() => setIsAddModalOpen(true)}
          leftIcon={<Plus className="w-3.5 h-3.5" />}
        >
          Add Course
        </Button>
      </div>

      {/* Filter Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {[
            { label: "All Semesters", val: "All" },
            { label: "Sem 3", val: 3 },
            { label: "Sem 5", val: 5 },
            { label: "Sem 7", val: 7 },
          ].map((item) => (
            <button
              key={String(item.val)}
              onClick={() => setSelectedSem(item.val as any)}
              className={`px-3 py-1.5 text-xs font-medium rounded-[6px] transition-colors whitespace-nowrap ${
                selectedSem === item.val
                  ? "bg-brand-50 text-brand-700 font-semibold border border-brand-100"
                  : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 border border-transparent"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search course code or title..."
            className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-neutral-900 placeholder:text-neutral-400 border border-neutral-300 rounded-[6px] outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
          />
        </div>
      </div>

      {/* Course Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredSubjects.map((sub) => (
          <div
            key={sub.id}
            onClick={() => setSelectedSubject(sub)}
            className="p-4 rounded-[10px] bg-surface border border-neutral-200 hover:border-brand-500 transition-colors cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-brand-700">
                  {sub.code}
                </span>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-[6px] bg-neutral-100 border border-neutral-200 text-neutral-600">
                  {sub.type} • {sub.credits} Credits
                </span>
              </div>

              <h3 className="font-semibold text-sm text-neutral-900 mt-2">
                {sub.name}
              </h3>
              <p className="text-xs text-neutral-500 line-clamp-2 mt-1 leading-relaxed">{sub.description}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-neutral-200 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-neutral-700 truncate max-w-[160px]">{sub.facultyName}</span>
                <span className="text-[11px] text-neutral-500">Sem {sub.semester}</span>
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] font-medium text-neutral-500 mb-1">
                  <span>Syllabus Covered</span>
                  <span className="font-mono font-semibold text-brand-700 tabular-nums">{sub.syllabusCompletion}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-neutral-100 overflow-hidden">
                  <div
                    className="h-full bg-brand-600 rounded-full transition-all duration-300"
                    style={{ width: `${sub.syllabusCompletion}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredSubjects.length === 0 && (
        <EmptyState
          icon={BookOpen}
          title="No courses found"
          description="Try adjusting your semester filter or search query."
          action={{
            label: "Reset Filters",
            onClick: () => {
              setSearchQuery("");
              setSelectedSem("All");
            },
          }}
        />
      )}

      {/* Course Detail Modal */}
      {selectedSubject && (
        <Modal
          isOpen={!!selectedSubject}
          onClose={() => setSelectedSubject(null)}
          title={`Course: ${selectedSubject.code} — ${selectedSubject.name}`}
          size="md"
          footer={
            <Button variant="secondary" size="sm" onClick={() => setSelectedSubject(null)}>
              Close
            </Button>
          }
        >
          <div className="space-y-4 text-xs text-neutral-800">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="font-mono font-semibold text-brand-700">{selectedSubject.code}</span>
                <span className="text-neutral-400">•</span>
                <span className="text-neutral-600">Semester {selectedSubject.semester}</span>
                <span className="text-neutral-400">•</span>
                <span className="text-neutral-600">{selectedSubject.credits} Credits ({selectedSubject.type})</span>
              </div>
              <p className="p-3 rounded-[6px] bg-surface-subtle border border-neutral-200 text-neutral-700 leading-relaxed">
                {selectedSubject.description}
              </p>
            </div>

            <div>
              <h4 className="overline-label mb-2">
                Curriculum Module Coverage
              </h4>
              <div className="space-y-1.5">
                {[
                  { mod: 1, title: "Foundations & Mathematical Principles", status: "Completed (100%)", done: true },
                  { mod: 2, title: "Architecture & Algorithmic Analysis", status: "Completed (100%)", done: true },
                  { mod: 3, title: "Transaction Concurrency & Protocols", status: "In Progress (60%)", done: false },
                  { mod: 4, title: "Failure Recovery & Consensus", status: "Upcoming", done: false },
                  { mod: 5, title: "Case Studies & Research Trends", status: "Upcoming", done: false },
                ].map((m) => (
                  <div
                    key={m.mod}
                    className="p-2.5 rounded-[6px] border border-neutral-200 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-[4px] bg-neutral-100 border border-neutral-200 flex items-center justify-center font-mono font-semibold text-[10px] text-neutral-700">
                        {m.mod}
                      </span>
                      <span className="font-medium text-neutral-800">{m.title}</span>
                    </div>
                    <span className={`text-[11px] font-semibold ${m.done ? "text-success" : "text-neutral-500"}`}>
                      {m.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Course Modal */}
      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Add New Course to Catalog"
          size="md"
        >
          <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Course Code</label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. CS504"
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs font-mono uppercase focus:ring-2 focus:ring-brand-600 focus:border-brand-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Compiler Design"
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs focus:ring-2 focus:ring-brand-600 focus:border-brand-600 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Credits</label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={formData.credits}
                  onChange={(e) => setFormData({ ...formData, credits: Number(e.target.value) })}
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Semester</label>
                <select
                  value={formData.semester}
                  onChange={(e) => setFormData({ ...formData, semester: Number(e.target.value) })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[6px] text-xs bg-surface text-neutral-900 outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>Semester {s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Instruction Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[6px] text-xs bg-surface text-neutral-900 outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                >
                  <option value="Theory">Theory</option>
                  <option value="Lab">Lab Practical</option>
                  <option value="Project">Project / Seminar</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-neutral-700 font-medium mb-1">Assigned Faculty Instructor</label>
              <select
                value={formData.facultyName}
                onChange={(e) => setFormData({ ...formData, facultyName: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[6px] text-xs bg-surface text-neutral-900 outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
              >
                {facultyList.map((f) => (
                  <option key={f.id} value={f.name}>{f.name} ({f.designation})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-neutral-700 font-medium mb-1">Course Description</label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter course scope, prerequisites, and learning outcomes..."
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
                Save Course
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
