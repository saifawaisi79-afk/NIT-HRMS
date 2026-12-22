"use client";

import React, { useState, useMemo } from "react";
import {
  GraduationCap,
  Search,
  Plus,
  Printer,
  FileText,
  IdCard,
  CalendarCheck,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { StudentRecord } from "@/lib/data/cse-demo-data";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { StatCard } from "@/components/ui/StatCard";
import { InlineCallout } from "@/components/ui/InlineCallout";
import { Tabs } from "@/components/ui/Tabs";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { Drawer } from "@/components/ui/Drawer";
import { Modal } from "@/components/ui/Modal";
import { FormField } from "@/components/ui/FormField";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Avatar } from "@/components/ui/Avatar";
import {
  StudentIdCardModal,
  AttendanceSheetModal,
} from "@/components/documents/PrintDocuments";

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
    avatar: "",
    dob: "",
    parentName: "",
    parentPhone: "",
    address: "",
  });

  const [idCardStudent, setIdCardStudent] = useState<StudentRecord | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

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
      year: 1,
      semester: 1,
      section: "A",
      cgpa: 0,
      backlogs: 0,
      attendanceRate: 0,
      status: "Active",
      avatar: "",
      dob: "",
      parentName: "",
      parentPhone: "",
      address: "",
    });
  };

  const studentColumns: DataTableColumn<StudentRecord>[] = [
    {
      key: "name",
      header: "Student",
      sortable: true,
      sortValue: (s) => s.name,
      cell: (s) => (
        <div className="flex items-center gap-2.5">
          <Avatar src={s.avatar} name={s.name} size="xs" shape="control" />
          <div className="min-w-0">
            <p className="font-medium text-neutral-900 truncate">{s.name}</p>
            <p className="text-[11px] text-neutral-500 whitespace-nowrap">
              {s.gender} · DOB: {s.dob}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "usn",
      header: "USN",
      sortable: true,
      sortValue: (s) => s.usn,
      cell: (s) => (
        <span className="font-mono font-medium text-neutral-700 whitespace-nowrap">{s.usn}</span>
      ),
    },
    {
      key: "semester",
      header: "Semester",
      sortable: true,
      sortValue: (s) => s.semester,
      cell: (s) => (
        <span className="whitespace-nowrap">
          <span className="font-medium text-neutral-800">Sem {s.semester}</span>
          <span className="text-neutral-500 ml-1">({s.section})</span>
        </span>
      ),
    },
    {
      key: "contact",
      header: "Contact",
      hideOnMobile: true,
      cell: (s) => (
        <div className="text-neutral-600">
          <p className="tabular-nums whitespace-nowrap">{s.phone}</p>
          <p className="text-[11px] text-neutral-400 truncate max-w-[180px]">{s.email}</p>
        </div>
      ),
    },
    {
      key: "attendanceRate",
      header: "Attendance",
      align: "right",
      sortable: true,
      sortValue: (s) => s.attendanceRate,
      cell: (s) => (
        <StatusDot
          variant={
            s.attendanceRate >= 85 ? "success" : s.attendanceRate >= 75 ? "warning" : "danger"
          }
          label={`${s.attendanceRate}%`}
        />
      ),
    },
    {
      key: "cgpa",
      header: "CGPA",
      align: "right",
      sortable: true,
      sortValue: (s) => s.cgpa,
      cell: (s) => (
        <span className="font-mono font-medium text-neutral-900 tabular-nums">
          {s.cgpa.toFixed(2)}
        </span>
      ),
    },
    {
      key: "backlogs",
      header: "Backlogs",
      align: "right",
      sortable: true,
      sortValue: (s) => s.backlogs,
      cell: (s) =>
        s.backlogs > 0 ? (
          <StatusDot
            variant="danger"
            label={`${s.backlogs} Backlog${s.backlogs > 1 ? "s" : ""}`}
          />
        ) : (
          <span className="text-neutral-400 text-xs font-mono">0</span>
        ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      sortValue: (s) => s.status,
      cell: (s) => (
        <StatusDot
          variant={s.status === "Active" ? "success" : "danger"}
          label={s.status}
        />
      ),
    },
    {
      key: "action",
      header: "Action",
      align: "right",
      cell: (s) => (
        <Button
          variant="ghost"
          size="xs"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedStudent(s);
          }}
        >
          View Dossier
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in text-neutral-800 font-sans">
      <PageHeader
        breadcrumbs={[{ label: "Academics" }, { label: "Students", href: "/students" }]}
        title="Student Directory & Academic Roll"
        subtitle="Department student roster, section assignments, attendance standing, and ID card printing."
        meta={<Badge variant="brand">Academic Directory</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={CalendarCheck}
              onClick={() => setSheetOpen(true)}
            >
              Attendance Sheet
            </Button>
          </div>
        }
      />

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard
          variant="compact"
          label="Total Enrolled"
          value={totalCount}
          trend={{ label: "Directory", tone: "neutral" }}
        />
        <StatCard
          variant="compact"
          label="Boys"
          value={boysCount}
          trend={{
            label: `${totalCount ? Math.round((boysCount / totalCount) * 100) : 0}% of cohort`,
            tone: "neutral",
          }}
        />
        <StatCard
          variant="compact"
          label="Girls"
          value={girlsCount}
          trend={{
            label: `${totalCount ? Math.round((girlsCount / totalCount) * 100) : 0}% of cohort`,
            tone: "neutral",
          }}
        />
        <StatCard
          variant="compact"
          label="Active Students"
          value={activeCount}
          trend={{
            label: `${totalCount ? ((activeCount / totalCount) * 100).toFixed(1) : 0}% regular`,
            tone: "success",
          }}
        />
        <StatCard
          variant="compact"
          label="Avg Attendance"
          value={`${avgAttendance}%`}
          trend={{ label: "Recorded sessions", tone: "brand" }}
        />
        <StatCard
          variant="compact"
          label="At Risk"
          value={atRiskCount}
          trend={{ label: "<75% or arrears", tone: atRiskCount > 0 ? "danger" : "success" }}
        />
      </div>

      {true && (
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <Tabs
              items={[
                { id: "All", label: "All Batches", count: studentList.length },
                { id: "4", label: "Final Year (Sem 7-8)" },
                { id: "3", label: "3rd Year (Sem 5-6)" },
                { id: "2", label: "2nd Year (Sem 3-4)" },
                { id: "1", label: "1st Year (Sem 1-2)" },
              ]}
              activeId={String(activeYear)}
              onChange={(id) => setActiveYear(id === "All" ? "All" : Number(id))}
              layoutId="students-year-tabs"
            />

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex shrink-0 rounded-[8px] border border-border-subtle bg-surface-subtle p-0.5 text-xs">
                {["All", "A", "B", "C"].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setActiveSection(sec)}
                    className={`px-2.5 py-1 font-medium rounded-[6px] transition-colors whitespace-nowrap ${activeSection === sec
                        ? "bg-surface text-brand-700 shadow-card font-semibold"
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
                  className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-neutral-900 placeholder:text-neutral-400 border border-neutral-300 rounded-[8px] focus:outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
                />
              </div>
            </div>
          </div>

          <DataTable
            data={filteredStudents}
            columns={studentColumns}
            keyExtractor={(s) => s.id}
            onRowClick={(s) => setSelectedStudent(s)}
            emptyTitle="No students match criteria"
            emptyDescription="Clear your search query or choose a different batch/section."
            emptyActionLabel="Reset Filters"
            onEmptyAction={() => {
              setSearchQuery("");
              setActiveYear("All");
              setActiveSection("All");
            }}
            onExportCsv={(rows) => {
              const csv = [
                ["Name", "USN", "Semester", "Section", "Attendance %", "CGPA", "Backlogs", "Status"],
                ...rows.map((r) => [
                  r.name,
                  r.usn,
                  r.semester,
                  r.section,
                  r.attendanceRate,
                  r.cgpa,
                  r.backlogs,
                  r.status,
                ]),
              ];
              const a = document.createElement("a");
              a.href = encodeURI("data:text/csv;charset=utf-8," + csv.map((e) => e.join(",")).join("\n"));
              a.download = "CSE_Students_Roll.csv";
              a.click();
              showToast("Roster Exported", `${rows.length} student rows exported to CSV.`);
            }}
          />
        </div>
      )}

      {/* Student Dossier Drawer */}
      <Drawer
        isOpen={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent ? `Student Dossier: ${selectedStudent.name}` : "Student Dossier"}
        subtitle={
          selectedStudent
            ? `${selectedStudent.usn} · Semester ${selectedStudent.semester} (Sec ${selectedStudent.section})`
            : undefined
        }
        width="lg"
        footer={
          selectedStudent && (
            <div className="flex flex-wrap items-center justify-between gap-2 w-full">
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  icon={IdCard}
                  onClick={() => setIdCardStudent(selectedStudent)}
                >
                  ID Card
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setStudentToDelete(selectedStudent)}
                >
                  Archive Student
                </Button>
              </div>
              <Button variant="secondary" size="sm" onClick={() => setSelectedStudent(null)}>
                Close Dossier
              </Button>
            </div>
          )
        }
      >
        {selectedStudent && (
          <div className="space-y-5 text-xs">
            <div className="flex items-center gap-3 pb-4 border-b border-border-subtle">
              <Avatar
                src={selectedStudent.avatar}
                name={selectedStudent.name}
                size="xl"
                tone="brand"
                shape="container"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-neutral-900 text-sm">
                    {selectedStudent.usn}
                  </span>
                  <Badge variant="brand">
                    Sem {selectedStudent.semester} (Sec {selectedStudent.section})
                  </Badge>
                </div>
                <h3 className="text-base font-serif font-medium text-neutral-900 mt-0.5">
                  {selectedStudent.name}
                </h3>
                <p className="text-xs text-neutral-500">
                  Department of Computer Science &amp; Engineering · NIT Raichur
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="p-3 rounded-[10px] bg-surface-subtle border border-border-subtle">
                <p className="text-[11px] text-neutral-500 font-medium">Cumulative GPA</p>
                <p className="text-base font-semibold text-neutral-900 mt-0.5 tabular-nums font-mono">
                  {selectedStudent.cgpa.toFixed(2)}
                </p>
              </div>
              <div className="p-3 rounded-[10px] bg-surface-subtle border border-border-subtle">
                <p className="text-[11px] text-neutral-500 font-medium">Attendance</p>
                <p
                  className={`text-base font-semibold mt-0.5 tabular-nums font-mono ${selectedStudent.attendanceRate >= 75 ? "text-success" : "text-danger"
                    }`}
                >
                  {selectedStudent.attendanceRate}%
                </p>
              </div>
              <div className="p-3 rounded-[10px] bg-surface-subtle border border-border-subtle">
                <p className="text-[11px] text-neutral-500 font-medium">Backlogs</p>
                <p
                  className={`text-base font-semibold mt-0.5 tabular-nums font-mono ${selectedStudent.backlogs > 0 ? "text-danger" : "text-neutral-800"
                    }`}
                >
                  {selectedStudent.backlogs}
                </p>
              </div>
              <div className="p-3 rounded-[10px] bg-surface-subtle border border-border-subtle">
                <p className="text-[11px] text-neutral-500 font-medium">Placement</p>
                <p className="text-xs font-semibold text-neutral-800 mt-1">
                  {selectedStudent.placedCompany
                    ? `${selectedStudent.placedCompany} (₹${selectedStudent.placedPackage} LPA)`
                    : "Eligible"}
                </p>
              </div>
            </div>

            <div>
              <h4 className="overline-label mb-2">Enrollment Summary</h4>
              <div className="divide-y divide-border-subtle rounded-[10px] border border-border-subtle bg-surface overflow-hidden">
                <div className="p-3 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-neutral-800">
                      Semester {selectedStudent.semester} · Section {selectedStudent.section}
                    </p>
                    <p className="text-[11px] text-neutral-500">
                      CGPA: {selectedStudent.cgpa} · Backlogs: {selectedStudent.backlogs}
                    </p>
                  </div>
                  <StatusDot
                    variant={selectedStudent.attendanceRate >= 75 ? "success" : "danger"}
                    label={`${selectedStudent.attendanceRate}%`}
                  />
                </div>
              </div>
            </div>

            <div>
              <h4 className="overline-label mb-2">Guardian &amp; Contact Information</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3 rounded-[10px] border border-border-subtle bg-surface">
                  <p className="text-[11px] text-neutral-500">Parent / Guardian</p>
                  <p className="font-semibold text-neutral-800">
                    {selectedStudent.parentName || "Not provided"}
                  </p>
                  <p className="text-[11px] text-neutral-600 tabular-nums mt-0.5">
                    {selectedStudent.parentPhone || "-"}
                  </p>
                </div>
                <div className="p-3 rounded-[10px] border border-border-subtle bg-surface">
                  <p className="text-[11px] text-neutral-500">Residential Address</p>
                  <p className="font-semibold text-neutral-800">{selectedStudent.address || "Not provided"}</p>
                  <p className="text-[11px] text-neutral-600 tabular-nums mt-0.5">
                    Mobile: {selectedStudent.phone || "-"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {idCardStudent && (
        <StudentIdCardModal
          isOpen
          onClose={() => setIdCardStudent(null)}
          student={{
            name: idCardStudent.name,
            usn: idCardStudent.usn,
            program: "B.Tech Program",
            semester: `Semester ${idCardStudent.semester}`,
            section: `Section ${idCardStudent.section}`,
            academicYear: "Active Session",
            avatar: idCardStudent.avatar,
          }}
        />
      )}

      {sheetOpen && (selectedStudent || studentList[0]) && (
        <AttendanceSheetModal
          isOpen
          onClose={() => setSheetOpen(false)}
          student={{
            name: (selectedStudent || studentList[0]).name,
            usn: (selectedStudent || studentList[0]).usn,
            program: "B.Tech Program",
            semester: `Semester ${(selectedStudent || studentList[0]).semester}`,
            section: `Section ${(selectedStudent || studentList[0]).section}`,
            academicYear: "Active Session",
          }}
          courses={[]}
          overallPct={(selectedStudent || studentList[0]).attendanceRate}
        />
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
                  placeholder="Student full name"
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
                  placeholder="USN / Roll Number"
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
                  placeholder="student@institution.edu"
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
