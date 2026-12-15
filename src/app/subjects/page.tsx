"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Plus,
  Search,
  ArrowUpRight,
  LayoutGrid,
  Table as TableIcon,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { SubjectCourse } from "@/lib/data/cse-demo-data";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { Tabs } from "@/components/ui/Tabs";
import { Drawer } from "@/components/ui/Drawer";
import { Modal } from "@/components/ui/Modal";
import { FormField } from "@/components/ui/FormField";
import { EmptyState } from "@/components/ui/EmptyState";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";

export default function SubjectsPage() {
  const { subjects, addSubject, facultyList, activePortal } = useDepartment();

  const [selectedSem, setSelectedSem] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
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

  const filteredSubjects = useMemo(() => {
    return subjects.filter((s) => {
      const matchSem = selectedSem === "All" || String(s.semester) === selectedSem;
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.facultyName.toLowerCase().includes(q);
      return matchSem && matchQuery;
    });
  }, [subjects, selectedSem, searchQuery]);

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

  const columns: DataTableColumn<SubjectCourse>[] = [
    {
      key: "code",
      header: "Code",
      sortable: true,
      sortValue: (s) => s.code,
      cell: (s) => (
        <Link
          href={`/subjects/${s.code}`}
          className="font-mono font-semibold text-brand-700 hover:underline"
        >
          {s.code}
        </Link>
      ),
    },
    {
      key: "name",
      header: "Course Title",
      sortable: true,
      sortValue: (s) => s.name,
      cell: (s) => (
        <div className="min-w-0">
          <Link href={`/subjects/${s.code}`} className="font-medium text-neutral-900 hover:underline">
            {s.name}
          </Link>
          <p className="text-[11px] text-neutral-500 line-clamp-1">{s.description}</p>
        </div>
      ),
    },
    {
      key: "semester",
      header: "Semester",
      sortable: true,
      sortValue: (s) => s.semester,
      cell: (s) => <span className="tabular-nums text-neutral-700">Sem {s.semester}</span>,
    },
    {
      key: "credits",
      header: "Credits",
      align: "right",
      sortable: true,
      sortValue: (s) => s.credits,
      cell: (s) => (
        <span className="font-mono text-neutral-700 tabular-nums">
          {s.credits} ({s.type})
        </span>
      ),
    },
    {
      key: "faculty",
      header: "Instructor",
      sortable: true,
      sortValue: (s) => s.facultyName,
      cell: (s) => <span className="text-neutral-700">{s.facultyName}</span>,
    },
    {
      key: "syllabus",
      header: "Syllabus",
      align: "right",
      sortable: true,
      sortValue: (s) => s.syllabusCompletion,
      cell: (s) => (
        <StatusDot
          variant={s.syllabusCompletion >= 70 ? "success" : "brand"}
          label={`${s.syllabusCompletion}%`}
        />
      ),
    },
  ];

  const semTabs = [
    { id: "All", label: "All Semesters", count: subjects.length },
    { id: "3", label: "Sem 3", count: subjects.filter((s) => s.semester === 3).length },
    { id: "5", label: "Sem 5", count: subjects.filter((s) => s.semester === 5).length },
    { id: "7", label: "Sem 7", count: subjects.filter((s) => s.semester === 7).length },
  ];

  return (
    <StaggerGroup className="space-y-6 font-sans">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Academics" }, { label: "Curriculum & Courses" }]}
          title="Curriculum & Course Catalog"
          subtitle="Syllabus modules, instructional credit weights, faculty instructors, and course pages."
          meta={<Badge variant="brand">B.Tech Computer Science &amp; Engineering</Badge>}
          actions={
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-[8px] border border-border-subtle bg-surface-subtle p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid layout"
                  className={`p-1.5 rounded-[6px] transition-colors ${
                    viewMode === "grid"
                      ? "bg-surface text-brand-700 shadow-card"
                      : "text-neutral-500 hover:text-neutral-800"
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  aria-label="Table layout"
                  className={`p-1.5 rounded-[6px] transition-colors ${
                    viewMode === "table"
                      ? "bg-surface text-brand-700 shadow-card"
                      : "text-neutral-500 hover:text-neutral-800"
                  }`}
                >
                  <TableIcon className="w-3.5 h-3.5" />
                </button>
              </div>

              {activePortal !== "Student" && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsAddModalOpen(true)}
                  icon={Plus}
                >
                  Add Course
                </Button>
              )}
            </div>
          }
        />
      </StaggerItem>

      {/* Filters Row */}
      <StaggerItem>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Tabs
            items={semTabs}
            activeId={selectedSem}
            onChange={setSelectedSem}
            layoutId="subjects-sem-tabs"
          />

          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search course code or title..."
              className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-neutral-900 placeholder:text-neutral-400 border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
            />
          </div>
        </div>
      </StaggerItem>

      {/* Content */}
      <StaggerItem>
        {filteredSubjects.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No courses match your filter"
            description="Adjust your semester filter or clear the search query to see the full CSE curriculum."
            action={{
              label: "Reset Filters",
              onClick: () => {
                setSearchQuery("");
                setSelectedSem("All");
              },
            }}
          />
        ) : viewMode === "table" ? (
          <DataTable
            data={filteredSubjects}
            columns={columns}
            keyExtractor={(s) => s.id}
            enableDensityToggle
            enableColumnToggle={false}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSubjects.map((sub) => (
              <div
                key={sub.id}
                className="bento-card bg-surface p-5 flex flex-col justify-between gap-4 hover:border-brand-500/70 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/subjects/${sub.code}`}
                      className="font-mono text-xs font-semibold text-brand-700 hover:underline inline-flex items-center gap-1"
                    >
                      <span>{sub.code}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </Link>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-[6px] bg-surface-subtle border border-border-subtle text-neutral-600 tabular-nums">
                      {sub.type} · {sub.credits} Credits
                    </span>
                  </div>

                  <Link href={`/subjects/${sub.code}`} className="block group">
                    <h3 className="text-base font-serif font-medium text-neutral-900 group-hover:text-brand-700 transition-colors">
                      {sub.name}
                    </h3>
                  </Link>
                  <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                    {sub.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-border-subtle space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-neutral-700 truncate">{sub.facultyName}</span>
                    <span className="text-[11px] font-mono text-neutral-500 tabular-nums">
                      Sem {sub.semester}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] text-neutral-500 mb-1.5">
                      <span>Syllabus covered</span>
                      <span className="font-mono font-semibold text-brand-700 tabular-nums">
                        {sub.syllabusCompletion}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-neutral-100 overflow-hidden">
                      <div
                        className="h-full bg-brand-600 rounded-full transition-all duration-300"
                        style={{ width: `${sub.syllabusCompletion}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedSubject(sub)}
                      className="text-xs font-medium text-neutral-600 hover:text-neutral-900"
                    >
                      Syllabus preview
                    </button>
                    <Link
                      href={`/subjects/${sub.code}`}
                      className="text-xs font-medium text-brand-700 hover:underline inline-flex items-center gap-1"
                    >
                      <span>Open workspace</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </StaggerItem>

      {/* Course Preview Drawer */}
      <Drawer
        isOpen={Boolean(selectedSubject)}
        onClose={() => setSelectedSubject(null)}
        title={selectedSubject ? `${selectedSubject.code} — ${selectedSubject.name}` : "Course"}
        subtitle={
          selectedSubject
            ? `Semester ${selectedSubject.semester} · ${selectedSubject.credits} Credits · ${selectedSubject.facultyName}`
            : undefined
        }
        footer={
          selectedSubject && (
            <div className="flex items-center justify-between gap-2 w-full">
              <Button variant="secondary" size="sm" onClick={() => setSelectedSubject(null)}>
                Close
              </Button>
              <Link href={`/subjects/${selectedSubject.code}`}>
                <Button variant="primary" size="sm" icon={ArrowUpRight}>
                  Open Full Course Page
                </Button>
              </Link>
            </div>
          )
        }
      >
        {selectedSubject && (
          <div className="space-y-5 text-xs text-neutral-800">
            <p className="p-3.5 rounded-[10px] bg-surface-subtle border border-border-subtle text-neutral-700 leading-relaxed">
              {selectedSubject.description}
            </p>

            <div>
              <h4 className="overline-label mb-2.5">Curriculum Module Coverage</h4>
              <div className="divide-y divide-border-subtle rounded-[10px] border border-border-subtle bg-surface overflow-hidden">
                {[
                  { mod: 1, title: "Foundations & Mathematical Principles", status: "Completed (100%)", done: true },
                  { mod: 2, title: "Architecture & Algorithmic Analysis", status: "Completed (100%)", done: true },
                  { mod: 3, title: "Transaction Concurrency & Protocols", status: "In Progress (60%)", done: false },
                  { mod: 4, title: "Failure Recovery & Consensus", status: "Upcoming", done: false },
                  { mod: 5, title: "Case Studies & Research Trends", status: "Upcoming", done: false },
                ].map((m) => (
                  <div key={m.mod} className="px-3.5 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded-[4px] bg-surface-subtle border border-border-subtle flex items-center justify-center font-mono font-semibold text-[10px] text-neutral-700">
                        {m.mod}
                      </span>
                      <span className="font-medium text-neutral-800">{m.title}</span>
                    </div>
                    <StatusDot variant={m.done ? "success" : "neutral"} label={m.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* Add Course Modal */}
      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Add New Course to Catalog"
          size="md"
        >
          <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Course Code" required>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. CS504"
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs font-mono uppercase focus:border-brand-600 focus:shadow-[var(--focus-ring)] outline-none"
                />
              </FormField>

              <FormField label="Course Title" required>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Compiler Design"
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs focus:border-brand-600 focus:shadow-[var(--focus-ring)] outline-none"
                />
              </FormField>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <FormField label="Credits">
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={formData.credits}
                  onChange={(e) => setFormData({ ...formData, credits: Number(e.target.value) })}
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
                />
              </FormField>

              <FormField label="Semester">
                <select
                  value={formData.semester}
                  onChange={(e) => setFormData({ ...formData, semester: Number(e.target.value) })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs bg-surface text-neutral-900 outline-none focus:border-brand-600"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Instruction Type">
                <select
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value as SubjectCourse["type"] })
                  }
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs bg-surface text-neutral-900 outline-none focus:border-brand-600"
                >
                  <option value="Theory">Theory</option>
                  <option value="Lab">Lab Practical</option>
                  <option value="Project">Project / Seminar</option>
                </select>
              </FormField>
            </div>

            <FormField label="Assigned Faculty Instructor">
              <select
                value={formData.facultyName}
                onChange={(e) => setFormData({ ...formData, facultyName: e.target.value })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs bg-surface text-neutral-900 outline-none focus:border-brand-600"
              >
                {facultyList.map((f) => (
                  <option key={f.id} value={f.name}>
                    {f.name} ({f.designation})
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Course Description">
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter course scope, prerequisites, and learning outcomes..."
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
                Save Course
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </StaggerGroup>
  );
}
