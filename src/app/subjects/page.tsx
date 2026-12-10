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
    <div className="space-y-5 animate-fade-in text-slate-800">
      <Breadcrumbs items={[{ label: "Academics" }, { label: "Curriculum & Courses", href: "/subjects" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Curriculum &amp; Course Catalog
            </h1>
            <Badge variant="brand">B.Tech Computer Science &amp; Engineering</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Syllabus breakdown, instructional credits, module coverage, and faculty assignments
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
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
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition whitespace-nowrap ${
                selectedSem === item.val
                  ? "bg-brand-50 text-brand-700 font-medium border border-brand-200"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search course code or title..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md outline-none focus:border-slate-500"
          />
        </div>
      </div>

      {/* Course Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredSubjects.map((sub) => (
          <div
            key={sub.id}
            onClick={() => setSelectedSubject(sub)}
            className="p-4 rounded-lg bg-white border border-slate-200 hover:border-slate-300 transition cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-brand">
                  {sub.code}
                </span>
                <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                  {sub.type} • {sub.credits} Credits
                </span>
              </div>

              <h3 className="font-bold text-sm text-slate-900 mt-2">
                {sub.name}
              </h3>
              <p className="text-xs text-slate-500 line-clamp-2 mt-1">{sub.description}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 truncate max-w-[150px]">{sub.facultyName}</span>
                <span className="text-[11px] text-slate-500">Sem {sub.semester}</span>
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] font-medium text-slate-500 mb-1">
                  <span>Syllabus Covered</span>
                  <span className="font-bold text-brand tabular-nums">{sub.syllabusCompletion}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-brand rounded-full transition-all duration-300"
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
          <div className="space-y-4 text-xs text-slate-800">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="font-mono font-bold text-brand">{selectedSubject.code}</span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-600">Semester {selectedSubject.semester}</span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-600">{selectedSubject.credits} Credits ({selectedSubject.type})</span>
              </div>
              <p className="p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-700 leading-relaxed">
                {selectedSubject.description}
              </p>
            </div>

            <div>
              <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider mb-2">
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
                    className="p-2 rounded border border-slate-200 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded bg-slate-100 flex items-center justify-center font-bold text-[10px] text-slate-700">
                        {m.mod}
                      </span>
                      <span className="font-medium text-slate-800">{m.title}</span>
                    </div>
                    <span className={`text-[10px] font-semibold ${m.done ? "text-emerald-700" : "text-slate-500"}`}>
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
                <label className="block text-slate-700 font-medium mb-1">Course Code</label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. CS504"
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs font-mono uppercase focus:border-slate-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Compiler Design"
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs focus:border-slate-500 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Credits</label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={formData.credits}
                  onChange={(e) => setFormData({ ...formData, credits: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Semester</label>
                <select
                  value={formData.semester}
                  onChange={(e) => setFormData({ ...formData, semester: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs bg-white outline-none focus:border-slate-500"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>Semester {s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Instruction Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs bg-white outline-none focus:border-slate-500"
                >
                  <option value="Theory">Theory</option>
                  <option value="Lab">Lab Practical</option>
                  <option value="Project">Project / Seminar</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1">Assigned Faculty Instructor</label>
              <select
                value={formData.facultyName}
                onChange={(e) => setFormData({ ...formData, facultyName: e.target.value })}
                className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs bg-white outline-none focus:border-slate-500"
              >
                {facultyList.map((f) => (
                  <option key={f.id} value={f.name}>{f.name} ({f.designation})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1">Course Description</label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter course scope, prerequisites, and learning outcomes..."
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
                Save Course
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
