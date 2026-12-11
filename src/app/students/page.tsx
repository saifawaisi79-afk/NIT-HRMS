"use client";

import React, { useState, useMemo } from "react";
import {
  GraduationCap,
  Search,
  Plus,
  Phone,
  Mail,
  Printer,
  FileText,
  UserCheck,
  AlertTriangle,
  Award,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { StudentRecord } from "@/lib/data/cse-demo-data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Avatar } from "@/components/ui/Avatar";

export default function StudentsPage() {
  const { studentList, addStudent, deleteStudent, showToast } = useDepartment();

  const [activeYear, setActiveYear] = useState<number | "All">("All");
  const [activeSection, setActiveSection] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [studentToDelete, setStudentToDelete] = useState<StudentRecord | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New student form
  const [formData, setFormData] = useState({
    name: "",
    usn: "",
    email: "",
    phone: "",
    gender: "Male" as "Male" | "Female",
    year: 3 as 1 | 2 | 3 | 4,
    semester: 5,
    section: "A" as "A" | "B" | "C",
    cgpa: 8.5,
    backlogs: 0,
    attendanceRate: 90.0,
    status: "Active" as "Active" | "At Risk",
    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
    dob: "2004-05-15",
    parentName: "",
    parentPhone: "",
    address: "Raichur, Karnataka",
  });

  const [viewMode, setViewMode] = useState<"directory" | "training_sheet">("directory");

  // Dynamic statistics
  const totalCount = studentList.length;
  const boysCount = studentList.filter((s) => s.gender === "Male").length;
  const girlsCount = studentList.filter((s) => s.gender === "Female").length;
  const activeCount = studentList.filter((s) => s.status === "Active").length;
  const avgAttendance =
    totalCount > 0
      ? (studentList.reduce((acc, s) => acc + s.attendanceRate, 0) / totalCount).toFixed(1)
      : "0.0";
  const atRiskCount = studentList.filter((s) => s.attendanceRate < 75 || s.backlogs > 0).length;

  // Filter students
  const filteredStudents = useMemo(() => {
    return studentList.filter((s) => {
      const matchesYear = activeYear === "All" || s.year === activeYear;
      const matchesSec = activeSection === "All" || s.section === activeSection;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.usn.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q);

      return matchesYear && matchesSec && matchesSearch;
    });
  }, [studentList, activeYear, activeSection, searchQuery]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.usn) return;
    addStudent(formData);
    setIsAddModalOpen(false);
    setFormData({
      name: "",
      usn: "",
      email: "",
      phone: "",
      gender: "Male",
      year: 4,
      semester: 8,
      section: "A",
      cgpa: 8.5,
      backlogs: 0,
      attendanceRate: 90.0,
      status: "Active",
      avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
      dob: "2001-05-15",
      parentName: "",
      parentPhone: "",
      address: "Raichur, Karnataka",
    });
  };

  return (
    <div className="space-y-5 animate-fade-in text-neutral-800">
      <Breadcrumbs items={[{ label: "Academics" }, { label: "Students", href: "/students" }]} />

      {/* Title & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="page-title">
              Student Directory &amp; Academic Roll
            </h1>
            <Badge variant="brand">NIT Raichur CSE</Badge>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            Department of Computer Science &amp; Engineering • Official Training &amp; Placement Register
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap max-w-full">
          <div className="inline-flex max-w-full overflow-x-auto rounded-[6px] border border-neutral-200 bg-neutral-100 p-0.5 text-xs">
            <button
              onClick={() => setViewMode("directory")}
              className={`px-3 py-1 font-medium rounded-[5px] transition-colors whitespace-nowrap ${
                viewMode === "directory"
                  ? "bg-surface text-neutral-900 border border-neutral-200"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              Interactive Directory
            </button>
            <button
              onClick={() => setViewMode("training_sheet")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 font-medium rounded-[5px] transition-colors whitespace-nowrap ${
                viewMode === "training_sheet"
                  ? "bg-surface text-brand-700 border border-neutral-200 font-semibold"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-neutral-500" strokeWidth={1.5} />
              <span>Official T&amp;P Batch-1 Sheet</span>
            </button>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Enrol Student
          </Button>
        </div>
      </div>

      {/* Official T&P Batch-1 Callout Banner (Fixed high-contrast token hierarchy) */}
      <div className="relative overflow-hidden rounded-[10px] bg-surface p-4 pl-5 text-neutral-900 border border-neutral-200">
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-brand-600" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <span className="overline-label text-brand-700 block mb-1">
              NET&apos;S NAVODAYA INSTITUTE OF TECHNOLOGY RAICHUR • T&amp;P CELL
            </span>
            <h3 className="text-sm font-semibold text-neutral-900">
              Academic Year 2021-22 | Batch - 1 Soft Skill Training
            </h3>
            <p className="text-xs text-neutral-600 mt-0.5">
              Training Schedule: <span className="font-semibold text-neutral-900">18.04.22 to 30.04.22</span> • 38 Registered CSE Students (USN: <span className="font-mono">3NA18CS001</span> to <span className="font-mono">3NA19CS401</span>)
            </p>
          </div>
          <div className="shrink-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setViewMode("training_sheet")}
            >
              {viewMode === "training_sheet" ? "Viewing Official Document" : "View Official Document →"}
            </Button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-3.5 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label flex items-center min-h-[24px] sm:min-h-0">Total Enrolled</span>
          <p className="text-xl font-semibold text-neutral-900 mt-1 tabular-nums">{totalCount}</p>
          <span className="text-[11px] text-neutral-500 mt-auto pt-1">Batch-1 (2021-22)</span>
        </div>
        <div className="p-3.5 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label flex items-center min-h-[24px] sm:min-h-0">Boys</span>
          <p className="text-xl font-semibold text-neutral-900 mt-1 tabular-nums">{boysCount}</p>
          <span className="text-[11px] text-neutral-500 tabular-nums mt-auto pt-1">
            {totalCount ? Math.round((boysCount / totalCount) * 100) : 0}% of class
          </span>
        </div>
        <div className="p-3.5 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label flex items-center min-h-[24px] sm:min-h-0">Girls</span>
          <p className="text-xl font-semibold text-neutral-900 mt-1 tabular-nums">{girlsCount}</p>
          <span className="text-[11px] text-neutral-500 tabular-nums mt-auto pt-1">
            {totalCount ? Math.round((girlsCount / totalCount) * 100) : 0}% of class
          </span>
        </div>
        <div className="p-3.5 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label flex items-center min-h-[24px] sm:min-h-0">Active Students</span>
          <p className="text-xl font-semibold text-neutral-900 mt-1 tabular-nums">{activeCount}</p>
          <span className="text-[11px] text-success font-medium tabular-nums mt-auto pt-1">
            {totalCount ? ((activeCount / totalCount) * 100).toFixed(1) : 0}% Regular
          </span>
        </div>
        <div className="p-3.5 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label flex items-center min-h-[24px] sm:min-h-0">Avg Attendance</span>
          <p className="text-xl font-semibold text-neutral-900 mt-1 tabular-nums">{avgAttendance}%</p>
          <span className="text-[11px] text-neutral-500 mt-auto pt-1">Recorded sessions</span>
        </div>
        <div className="p-3.5 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label flex items-center min-h-[24px] sm:min-h-0">Students At Risk</span>
          <p className="text-xl font-semibold text-danger mt-1 tabular-nums">{atRiskCount}</p>
          <span className="text-[11px] text-danger font-medium mt-auto pt-1">&lt;75% Att. or backlogs</span>
        </div>
      </div>

      {/* Official Training Sheet Mode */}
      {viewMode === "training_sheet" ? (
        <div className="bg-surface rounded-[10px] border border-neutral-300 p-6 md:p-8 max-w-4xl mx-auto print:m-0 print:p-2 print:border-none">
          {/* Action bar for print */}
          <div className="flex items-center justify-between pb-4 border-b border-neutral-200 mb-6 print:hidden">
            <div>
              <p className="font-semibold text-neutral-900 text-sm">Official Record Archive</p>
              <p className="text-xs text-neutral-500">Format matches Training &amp; Placement Cell hardcopy archive</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="primary"
                size="sm"
                onClick={() => window.print()}
                leftIcon={<Printer className="w-3.5 h-3.5" />}
              >
                Print Batch Record
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setViewMode("directory")}
              >
                Return to Directory
              </Button>
            </div>
          </div>

          {/* Official Document Header */}
          <div className="text-center font-serif text-neutral-900 space-y-1 mb-6 pb-2 border-b-2 border-neutral-900">
            <h2 className="text-sm sm:text-base font-bold tracking-wider uppercase">
              NET'S
            </h2>
            <h1 className="text-base sm:text-lg font-black tracking-wide uppercase">
              NAVODAYA INSTITUTE OF TECHNOLOGY RAICHUR
            </h1>
            <h3 className="text-xs sm:text-sm font-bold">
              Training &amp; Placement Cell
            </h3>
            <h4 className="text-xs font-bold tracking-wide uppercase">
              ACADEMIC YEAR 2021-22
            </h4>
            <h4 className="text-xs font-extrabold tracking-wide">
              Batch - 1
            </h4>
            <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider underline underline-offset-4">
              Soft skill Training
            </h4>
            <h5 className="text-xs font-extrabold">
              18.04.22 to 30.04.22
            </h5>
          </div>

          {/* Search bar inside sheet for quick verification */}
          <div className="mb-4 print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search USN or Name in Batch 1..."
                className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
              />
            </div>
            <span className="text-xs text-neutral-500 tabular-nums">
              Showing {filteredStudents.length} of {studentList.length} Students
            </span>
          </div>

          {/* Authentic Document Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border-2 border-neutral-900 text-left font-serif text-xs">
              <thead>
                <tr className="border-b-2 border-neutral-900 bg-neutral-100 text-neutral-900 font-bold text-center">
                  <th className="border-r-2 border-neutral-900 py-2 px-3 w-16">S.NO</th>
                  <th className="border-r-2 border-neutral-900 py-2 px-4 w-36">USN</th>
                  <th className="border-r-2 border-neutral-900 py-2 px-6 text-left">NAME OF THE STUDENT</th>
                  <th className="py-2 px-6 w-24">Dept.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-300">
                {filteredStudents.map((s, idx) => (
                  <tr
                    key={s.id}
                    onClick={() => setSelectedStudent(s)}
                    className="hover:bg-neutral-50 transition cursor-pointer"
                  >
                    <td className="border-r-2 border-neutral-900 py-1.5 px-3 text-center font-semibold text-neutral-800 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="border-r-2 border-neutral-900 py-1.5 px-4 font-mono font-semibold text-neutral-900 whitespace-nowrap">
                      {s.usn}
                    </td>
                    <td className="border-r-2 border-neutral-900 py-1.5 px-6 font-semibold uppercase tracking-wide text-neutral-900">
                      {s.name}
                    </td>
                    <td className="py-1.5 px-6 text-center font-semibold text-neutral-900">
                      CSE
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Document Footer Signatures */}
          <div className="mt-12 pt-8 flex items-end justify-between text-xs font-serif font-semibold text-neutral-900">
            <div className="text-center">
              <p className="border-t border-neutral-900 pt-1 w-44">T&amp;P Officer</p>
            </div>
            <div className="text-center">
              <p className="border-t border-neutral-900 pt-1 w-44">Principal / Director</p>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Controls: Year Tabs, Section, Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0">
              {[
                { label: "All Batches", val: "All" },
                { label: "Final Year (Sem 7-8)", val: 4 },
                { label: "3rd Year (Sem 5-6)", val: 3 },
                { label: "2nd Year (Sem 3-4)", val: 2 },
                { label: "1st Year (Sem 1-2)", val: 1 },
              ].map((y) => (
                <button
                  key={String(y.val)}
                  onClick={() => setActiveYear(y.val as any)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-[6px] transition-colors whitespace-nowrap ${
                    activeYear === y.val
                      ? "bg-brand-50 text-brand-700 font-semibold border border-brand-100"
                      : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 border border-transparent"
                  }`}
                >
                  {y.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex shrink-0 rounded-[6px] border border-neutral-200 bg-neutral-100 p-0.5 text-xs">
                {["All", "A", "B", "C"].map((sec) => (
                  <button
                    key={sec}
                    onClick={() => setActiveSection(sec)}
                    className={`px-2.5 py-1 font-medium rounded-[5px] transition-colors whitespace-nowrap ${
                      activeSection === sec
                        ? "bg-surface text-neutral-900 border border-neutral-200 font-semibold"
                        : "text-neutral-600 hover:text-neutral-900"
                    }`}
                  >
                    Sec {sec}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name or USN..."
                  className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-neutral-900 placeholder:text-neutral-400 border border-neutral-300 rounded-[6px] focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                />
              </div>
            </div>
          </div>

          {/* Student Table */}
          <div className="bg-surface rounded-[10px] border border-neutral-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 z-10 bg-surface-subtle border-b border-neutral-200 text-neutral-500 font-semibold uppercase tracking-[0.06em] text-[11px]">
                  <tr>
                    <th className="py-2.5 px-3.5">Student</th>
                    <th className="py-2.5 px-3.5">USN</th>
                    <th className="py-2.5 px-3.5">Semester</th>
                    <th className="py-2.5 px-3.5">Contact</th>
                    <th className="py-2.5 px-3.5 text-right">Attendance</th>
                    <th className="py-2.5 px-3.5 text-right">CGPA</th>
                    <th className="py-2.5 px-3.5 text-right">Backlogs</th>
                    <th className="py-2.5 px-3.5">Status</th>
                    <th className="py-2.5 px-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {filteredStudents.map((s) => (
                    <tr
                      key={s.id}
                      className="h-11 hover:bg-row-hover transition-colors cursor-pointer"
                      onClick={() => setSelectedStudent(s)}
                    >
                      <td className="py-2.5 px-3.5">
                        <div className="flex items-center gap-2.5">
                          <Avatar src={s.avatar} name={s.name} size="sm" shape="control" />
                          <div className="min-w-0">
                            <p className="font-medium text-neutral-900 truncate">{s.name}</p>
                            <p className="text-[11px] text-neutral-500 whitespace-nowrap">{s.gender} • DOB: {s.dob}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-3.5 font-mono font-medium text-neutral-700 whitespace-nowrap">{s.usn}</td>

                      <td className="py-2.5 px-3.5 whitespace-nowrap">
                        <span className="font-medium text-neutral-800">Sem {s.semester}</span>
                        <span className="text-neutral-500 ml-1">({s.section})</span>
                      </td>

                      <td className="py-2.5 px-3.5 text-neutral-600">
                        <p className="tabular-nums whitespace-nowrap">{s.phone}</p>
                        <p className="text-[11px] text-neutral-400 truncate max-w-[180px]">{s.email}</p>
                      </td>

                      <td className="py-2.5 px-3.5 text-right tabular-nums whitespace-nowrap">
                        <Badge
                          variant={
                            s.attendanceRate >= 85
                              ? "success"
                              : s.attendanceRate >= 75
                              ? "warning"
                              : "danger"
                          }
                          dot
                        >
                          {s.attendanceRate}%
                        </Badge>
                      </td>

                      <td className="py-2.5 px-3.5 text-right font-mono font-medium text-neutral-900 tabular-nums">
                        {s.cgpa.toFixed(2)}
                      </td>

                      <td className="py-2.5 px-3.5 text-right tabular-nums">
                        {s.backlogs > 0 ? (
                          <Badge variant="danger">
                            {s.backlogs} Backlog{s.backlogs > 1 ? "s" : ""}
                          </Badge>
                        ) : (
                          <span className="text-neutral-400 text-xs font-mono">0</span>
                        )}
                      </td>

                      <td className="py-2.5 px-3.5 whitespace-nowrap">
                        <Badge variant={s.status === "Active" ? "success" : "danger"}>
                          {s.status}
                        </Badge>
                      </td>

                      <td className="py-2.5 px-3.5 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => setSelectedStudent(s)}
                          className="text-brand-600 hover:text-brand-700 hover:underline"
                        >
                          View Dossier
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredStudents.length === 0 && (
              <div className="p-6">
                <EmptyState
                  icon={GraduationCap}
                  title="No students match criteria"
                  description="Try clearing your search query or selecting a different batch or section."
                  action={{
                    label: "Reset Filters",
                    onClick: () => {
                      setSearchQuery("");
                      setActiveYear("All");
                      setActiveSection("All");
                    },
                  }}
                />
              </div>
            )}
          </div>
        </>
      )}

      {/* Student Profile Modal */}
      {selectedStudent && (
        <Modal
          isOpen={!!selectedStudent}
          onClose={() => setSelectedStudent(null)}
          title={`Student Dossier: ${selectedStudent.name}`}
          size="lg"
          footer={
            <div className="flex items-center justify-between w-full">
              <Button
                variant="danger"
                size="sm"
                onClick={() => setStudentToDelete(selectedStudent)}
              >
                Archive Student
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setSelectedStudent(null)}>
                Close Dossier
              </Button>
            </div>
          }
        >
          <div className="space-y-4 text-xs">
            {/* Header info */}
            <div className="flex items-center gap-3 pb-3 border-b border-neutral-200">
              <Avatar src={selectedStudent.avatar} name={selectedStudent.name} size="xl" tone="brand" shape="container" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-neutral-900 text-sm">
                    {selectedStudent.usn}
                  </span>
                  <Badge variant="brand">Sem {selectedStudent.semester} (Sec {selectedStudent.section})</Badge>
                </div>
                <h3 className="text-base font-semibold text-neutral-900 mt-0.5">{selectedStudent.name}</h3>
                <p className="text-xs text-neutral-500">
                  Department of Computer Science &amp; Engineering • NIT Raichur
                </p>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="p-2.5 rounded-[6px] bg-surface-subtle border border-neutral-200">
                <p className="text-[11px] text-neutral-500 font-medium">Cumulative GPA</p>
                <p className="text-base font-semibold text-neutral-900 mt-0.5 tabular-nums font-mono">
                  {selectedStudent.cgpa.toFixed(2)}
                </p>
              </div>
              <div className="p-2.5 rounded-[6px] bg-surface-subtle border border-neutral-200">
                <p className="text-[11px] text-neutral-500 font-medium">Attendance</p>
                <p className={`text-base font-semibold mt-0.5 tabular-nums font-mono ${selectedStudent.attendanceRate >= 75 ? "text-success" : "text-danger"}`}>
                  {selectedStudent.attendanceRate}%
                </p>
              </div>
              <div className="p-2.5 rounded-[6px] bg-surface-subtle border border-neutral-200">
                <p className="text-[11px] text-neutral-500 font-medium">Backlogs</p>
                <p className={`text-base font-semibold mt-0.5 tabular-nums font-mono ${selectedStudent.backlogs > 0 ? "text-danger" : "text-neutral-800"}`}>
                  {selectedStudent.backlogs}
                </p>
              </div>
              <div className="p-2.5 rounded-[6px] bg-surface-subtle border border-neutral-200">
                <p className="text-[11px] text-neutral-500 font-medium">Placement</p>
                <p className="text-xs font-semibold text-neutral-800 mt-1">
                  {selectedStudent.placedCompany
                    ? `${selectedStudent.placedCompany} (₹${selectedStudent.placedPackage} LPA)`
                    : "Eligible"}
                </p>
              </div>
            </div>

            {/* Attendance Breakdown */}
            <div>
              <h4 className="overline-label mb-2">
                Subject Attendance Breakdown
              </h4>
              <div className="space-y-1.5">
                <div className="p-2.5 rounded-[6px] border border-neutral-200 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-neutral-800">CS501: Database Management Systems</p>
                    <p className="text-[11px] text-neutral-500">Dr. Priya Sharma • 38/40 classes attended</p>
                  </div>
                  <span className="font-semibold font-mono text-success tabular-nums">95.0%</span>
                </div>
                <div className="p-2.5 rounded-[6px] border border-neutral-200 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-neutral-800">CS502: Operating Systems</p>
                    <p className="text-[11px] text-neutral-500">Dr. Anand K. Rao • 36/40 classes attended</p>
                  </div>
                  <span className="font-semibold font-mono text-success tabular-nums">90.0%</span>
                </div>
                <div className="p-2.5 rounded-[6px] border border-neutral-200 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-neutral-800">CS503: Computer Networks</p>
                    <p className="text-[11px] text-neutral-500">Dr. Meenakshi S. • 35/38 classes attended</p>
                  </div>
                  <span className="font-semibold font-mono text-success tabular-nums">92.1%</span>
                </div>
              </div>
            </div>

            {/* Guardian & Contact */}
            <div>
              <h4 className="overline-label mb-2">
                Guardian &amp; Contact Information
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="p-2.5 rounded-[6px] border border-neutral-200">
                  <p className="text-[11px] text-neutral-500">Parent / Guardian</p>
                  <p className="font-semibold text-neutral-800">{selectedStudent.parentName || "Sunil Sharma"}</p>
                  <p className="text-[11px] text-neutral-600 tabular-nums mt-0.5">{selectedStudent.parentPhone || "+91 94480 12000"}</p>
                </div>
                <div className="p-2.5 rounded-[6px] border border-neutral-200">
                  <p className="text-[11px] text-neutral-500">Residential Address</p>
                  <p className="font-semibold text-neutral-800">{selectedStudent.address}</p>
                  <p className="text-[11px] text-neutral-600 tabular-nums mt-0.5">Mobile: {selectedStudent.phone}</p>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Enrol Student Modal */}
      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Enrol New Student"
          size="md"
        >
          <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Diya Patel"
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">USN (University Seat No)</label>
                <input
                  type="text"
                  required
                  value={formData.usn}
                  onChange={(e) => setFormData({ ...formData, usn: e.target.value.toUpperCase() })}
                  placeholder="1NT23CS045"
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Semester</label>
                <select
                  value={formData.semester}
                  onChange={(e) => {
                    const sem = Number(e.target.value);
                    const yr = Math.ceil(sem / 2) as 1 | 2 | 3 | 4;
                    setFormData({ ...formData, semester: sem, year: yr });
                  }}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[6px] text-xs bg-surface text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>Semester {s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Section</label>
                <select
                  value={formData.section}
                  onChange={(e) => setFormData({ ...formData, section: e.target.value as any })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[6px] text-xs bg-surface text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                >
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                  <option value="C">Section C</option>
                </select>
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Gender</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[6px] text-xs bg-surface text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Student Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="student@nitcampus.ac.in"
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Mobile Number</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Parent Name</label>
                <input
                  type="text"
                  value={formData.parentName}
                  onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                  placeholder="Guardian Full Name"
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Parent Phone</label>
                <input
                  type="text"
                  value={formData.parentPhone}
                  onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value })}
                  placeholder="+91 94480 00000"
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                />
              </div>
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
                Save Enrolment
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Archive Student Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!studentToDelete}
        onClose={() => setStudentToDelete(null)}
        title="Archive Student Record"
        description={
          studentToDelete && (
            <p>
              Are you sure you want to archive <strong>{studentToDelete.name}</strong> (
              <span className="font-mono">{studentToDelete.usn}</span>, Semester {studentToDelete.semester})? 
              This will remove the student from active class rosters and rosters.
            </p>
          )
        }
        confirmLabel="Archive Record"
        isDestructive={true}
        onConfirm={() => {
          if (studentToDelete) {
            const archived = studentToDelete;
            deleteStudent(archived.id);
            setStudentToDelete(null);
            setSelectedStudent(null);
            showToast(
              "Student Archived",
              `${archived.name} (${archived.usn}) was archived from active registry.`,
              "warning",
              {
                label: "Undo",
                onUndo: () => {
                  addStudent(archived);
                  showToast("Archive Reverted", `${archived.name} restored to active registry.`, "info");
                },
              }
            );
          }
        }}
      />
    </div>
  );
}
