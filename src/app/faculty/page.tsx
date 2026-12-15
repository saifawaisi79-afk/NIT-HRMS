"use client";

import React, { useMemo, useState } from "react";
import { Users, Search, Plus } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { FacultyMember } from "@/lib/data/cse-demo-data";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { StatCard } from "@/components/ui/StatCard";
import { Tabs } from "@/components/ui/Tabs";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { Drawer } from "@/components/ui/Drawer";
import { Modal } from "@/components/ui/Modal";
import { FormField } from "@/components/ui/FormField";
import { Avatar } from "@/components/ui/Avatar";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";

export default function FacultyPage() {
  const { facultyList, addFaculty, showToast } = useDepartment();

  const [activeTab, setActiveTab] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyMember | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    designation: "Assistant Professor" as FacultyMember["designation"],
    qualification: "M.Tech, Ph.D",
    department: "Computer Science & Engineering",
    email: "",
    phone: "",
    subjects: "",
    experienceYears: 5,
    attendanceRate: 95.0,
    status: "Active" as FacultyMember["status"],
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    officeRoom: "CS-310",
    specialization: "",
    joiningDate: "2026-08-01",
    publicationsCount: 2,
  });

  const filteredFaculty = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return facultyList.filter((f) => {
      const matchesTab =
        activeTab === "All" ||
        (activeTab === "Professors" && f.designation === "Professor") ||
        (activeTab === "Associate Professors" && f.designation === "Associate Professor") ||
        (activeTab === "Assistant Professors" && f.designation === "Assistant Professor") ||
        (activeTab === "Guest Faculty" && f.designation === "Guest Faculty");

      const matchesSearch =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.email.toLowerCase().includes(q) ||
        f.empId.toLowerCase().includes(q) ||
        f.specialization.toLowerCase().includes(q) ||
        f.subjects.some((s) => s.toLowerCase().includes(q));

      return matchesTab && matchesSearch;
    });
  }, [facultyList, activeTab, searchQuery]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;

    addFaculty({
      ...formData,
      subjects: formData.subjects
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    });

    setIsAddModalOpen(false);
    setFormData({
      name: "",
      designation: "Assistant Professor",
      qualification: "M.Tech, Ph.D",
      department: "Computer Science & Engineering",
      email: "",
      phone: "",
      subjects: "",
      experienceYears: 5,
      attendanceRate: 95.0,
      status: "Active",
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      officeRoom: "CS-310",
      specialization: "",
      joiningDate: "2026-08-01",
      publicationsCount: 2,
    });
  };

  const getDesignationBadgeVariant = (designation: string) => {
    switch (designation) {
      case "Professor":
        return "brand" as const;
      case "Associate Professor":
        return "info" as const;
      case "Guest Faculty":
        return "warning" as const;
      default:
        return "neutral" as const;
    }
  };

  const columns: DataTableColumn<FacultyMember>[] = [
    {
      key: "name",
      header: "Faculty Name",
      sortable: true,
      sortValue: (f) => f.name,
      cell: (f) => (
        <div className="flex items-center gap-2.5">
          <Avatar src={f.avatar} name={f.name} size="xs" shape="control" />
          <div className="min-w-0">
            <p className="font-medium text-neutral-900 truncate">{f.name}</p>
            <p className="text-[11px] text-neutral-500 truncate">{f.qualification}</p>
          </div>
        </div>
      ),
    },
    {
      key: "empId",
      header: "Emp ID",
      sortable: true,
      sortValue: (f) => f.empId,
      cell: (f) => (
        <span className="font-mono text-[11px] text-neutral-600 whitespace-nowrap">{f.empId}</span>
      ),
    },
    {
      key: "designation",
      header: "Designation",
      sortable: true,
      sortValue: (f) => f.designation,
      cell: (f) => <Badge variant={getDesignationBadgeVariant(f.designation)}>{f.designation}</Badge>,
    },
    {
      key: "subjects",
      header: "Primary Course",
      cell: (f) => (
        <div className="flex items-center gap-1.5">
          <span className="font-medium text-neutral-800">{f.subjects[0] || "Core"}</span>
          {f.subjects.length > 1 && (
            <Badge variant="neutral" size="sm">
              +{f.subjects.length - 1}
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: "contact",
      header: "Contact",
      hideOnMobile: true,
      cell: (f) => (
        <div className="text-neutral-600">
          <p className="tabular-nums whitespace-nowrap">{f.phone}</p>
          <p className="text-[11px] text-neutral-400 truncate max-w-[180px]">{f.email}</p>
        </div>
      ),
    },
    {
      key: "experienceYears",
      header: "Experience",
      align: "right",
      sortable: true,
      sortValue: (f) => f.experienceYears,
      cell: (f) => (
        <span className="font-mono text-neutral-800 tabular-nums whitespace-nowrap">
          {f.experienceYears} yrs
        </span>
      ),
    },
    {
      key: "attendanceRate",
      header: "Attendance",
      align: "right",
      sortable: true,
      sortValue: (f) => f.attendanceRate,
      cell: (f) => <StatusDot variant="success" label={`${f.attendanceRate}%`} />,
    },
    {
      key: "status",
      header: "Status",
      cell: (f) => (
        <StatusDot
          variant={f.status === "Active" ? "success" : "warning"}
          label={f.status}
        />
      ),
    },
    {
      key: "action",
      header: "Action",
      align: "right",
      cell: (f) => (
        <Button
          variant="ghost"
          size="xs"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedFaculty(f);
          }}
        >
          Profile
        </Button>
      ),
    },
  ];

  const profCount = facultyList.filter((f) => f.designation === "Professor").length;
  const assocCount = facultyList.filter((f) => f.designation === "Associate Professor").length;
  const asstCount = facultyList.filter((f) => f.designation === "Assistant Professor").length;
  const pubTotal = facultyList.reduce((acc, f) => acc + (f.publicationsCount || 0), 0);

  return (
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Academics" }, { label: "Faculty Registry" }]}
          title="Faculty Registry"
          subtitle="Teaching staff profiles, designation hierarchy, workload assignments, and academic output."
          meta={<Badge variant="brand">Department of Computer Science &amp; Engineering</Badge>}
          actions={
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsAddModalOpen(true)}
              icon={Plus}
            >
              Add Faculty Member
            </Button>
          }
        />
      </StaggerItem>

      {/* Cadre Overview Cards */}
      <StaggerItem>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            variant="compact"
            label="Department Cadre"
            value={`${facultyList.length} Faculty`}
            trend={{ label: `${profCount} Prof · ${assocCount} Assoc · ${asstCount} Asst`, tone: "neutral" }}
          />
          <StatCard
            variant="compact"
            label="Research & Scholarship"
            value={`${pubTotal} Papers`}
            trend={{ label: "Scopus / IEEE / ACM indexed", tone: "brand" }}
          />
          <StatCard
            variant="compact"
            label="Curriculum Delivery"
            value="98.4% On Schedule"
            trend={{ label: "Across Semesters 1–8", tone: "success" }}
          />
        </div>
      </StaggerItem>

      {/* Filter Tabs & DataTable */}
      <StaggerItem className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <Tabs
            items={[
              { id: "All", label: "All Faculty", count: facultyList.length },
              { id: "Professors", label: "Professors", count: profCount },
              { id: "Associate Professors", label: "Associate", count: assocCount },
              { id: "Assistant Professors", label: "Assistant", count: asstCount },
              {
                id: "Guest Faculty",
                label: "Guest",
                count: facultyList.filter((f) => f.designation === "Guest Faculty").length,
              },
            ]}
            activeId={activeTab}
            onChange={setActiveTab}
            layoutId="faculty-cadre-tabs"
          />

          <div className="relative w-full lg:w-72">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search faculty, subject, specialization..."
              className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-neutral-900 placeholder:text-neutral-400 border border-neutral-300 rounded-[8px] focus:outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
            />
          </div>
        </div>

        <DataTable
          data={filteredFaculty}
          columns={columns}
          keyExtractor={(f) => f.id}
          onRowClick={(f) => setSelectedFaculty(f)}
          emptyTitle="No faculty members found"
          emptyDescription="Adjust your search query or switch designation category."
          emptyActionLabel="Reset Search"
          onEmptyAction={() => {
            setSearchQuery("");
            setActiveTab("All");
          }}
          onExportCsv={(rows) => {
            const csv = [
              ["Emp ID", "Name", "Designation", "Email", "Experience (yrs)", "Presence %"],
              ...rows.map((r) => [
                r.empId,
                r.name,
                r.designation,
                r.email,
                r.experienceYears,
                r.attendanceRate,
              ]),
            ];
            const a = document.createElement("a");
            a.href = encodeURI("data:text/csv;charset=utf-8," + csv.map((e) => e.join(",")).join("\n"));
            a.download = "CSE_Faculty_Directory.csv";
            a.click();
            showToast("Directory Exported", `${rows.length} faculty rows exported to CSV.`);
          }}
        />
      </StaggerItem>

      {/* Faculty Profile Drawer */}
      <Drawer
        isOpen={Boolean(selectedFaculty)}
        onClose={() => setSelectedFaculty(null)}
        title={selectedFaculty ? `Faculty Profile: ${selectedFaculty.name}` : "Faculty Profile"}
        subtitle={
          selectedFaculty ? `${selectedFaculty.empId} · ${selectedFaculty.designation}` : undefined
        }
        width="lg"
        footer={
          <Button variant="secondary" size="sm" onClick={() => setSelectedFaculty(null)}>
            Close
          </Button>
        }
      >
        {selectedFaculty && (
          <div className="space-y-5 text-xs">
            <div className="flex items-center gap-3 pb-4 border-b border-border-subtle">
              <Avatar
                src={selectedFaculty.avatar}
                name={selectedFaculty.name}
                size="xl"
                tone="brand"
                shape="container"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-semibold text-neutral-900 text-sm">
                    {selectedFaculty.empId}
                  </span>
                  <Badge variant={getDesignationBadgeVariant(selectedFaculty.designation)}>
                    {selectedFaculty.designation}
                  </Badge>
                  <span className="text-neutral-500 font-medium">
                    Room {selectedFaculty.officeRoom}
                  </span>
                </div>
                <h3 className="text-base font-serif font-medium text-neutral-900 mt-0.5">
                  {selectedFaculty.name}
                </h3>
                <p className="text-xs text-neutral-500">
                  {selectedFaculty.qualification} · Department of Computer Science &amp; Engineering
                </p>
              </div>
            </div>

            <div>
              <h4 className="overline-label mb-1.5">Specialization &amp; Research Focus</h4>
              <p className="p-3.5 rounded-[10px] bg-surface-subtle border border-border-subtle text-neutral-700 leading-relaxed">
                {selectedFaculty.specialization ||
                  "Computer Systems, Algorithms and Software Engineering"}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-[10px] bg-surface-subtle border border-border-subtle">
                <p className="text-[11px] text-neutral-500 font-medium">Experience</p>
                <p className="text-base font-semibold text-neutral-900 mt-0.5 tabular-nums font-mono">
                  {selectedFaculty.experienceYears} yrs
                </p>
              </div>
              <div className="p-3 rounded-[10px] bg-surface-subtle border border-border-subtle">
                <p className="text-[11px] text-neutral-500 font-medium">Attendance</p>
                <p className="text-base font-semibold text-success mt-0.5 tabular-nums font-mono">
                  {selectedFaculty.attendanceRate}%
                </p>
              </div>
              <div className="p-3 rounded-[10px] bg-surface-subtle border border-border-subtle">
                <p className="text-[11px] text-neutral-500 font-medium">Publications</p>
                <p className="text-base font-semibold text-brand-700 mt-0.5 tabular-nums font-mono">
                  {selectedFaculty.publicationsCount}
                </p>
              </div>
            </div>

            <div>
              <h4 className="overline-label mb-1.5">Communication &amp; Office</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3 rounded-[10px] border border-border-subtle bg-surface">
                  <p className="text-[11px] text-neutral-500">Institutional Email</p>
                  <p className="font-semibold text-neutral-800">{selectedFaculty.email}</p>
                </div>
                <div className="p-3 rounded-[10px] border border-border-subtle bg-surface">
                  <p className="text-[11px] text-neutral-500">Contact Number</p>
                  <p className="font-semibold text-neutral-800 tabular-nums">
                    {selectedFaculty.phone}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="overline-label mb-1.5">Courses Taught</h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedFaculty.subjects.map((sub, idx) => (
                  <Badge key={idx} variant="neutral">
                    {sub}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* Add Faculty Modal */}
      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Add New Faculty Member"
          size="md"
        >
          <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Full Name" required>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Dr. Kavita Sharma"
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
                />
              </FormField>

              <FormField label="Designation">
                <select
                  value={formData.designation}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      designation: e.target.value as FacultyMember["designation"],
                    })
                  }
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs bg-surface text-neutral-900 outline-none focus:border-brand-600"
                >
                  <option value="Professor">Professor</option>
                  <option value="Associate Professor">Associate Professor</option>
                  <option value="Assistant Professor">Assistant Professor</option>
                  <option value="Guest Faculty">Guest Faculty</option>
                </select>
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Qualifications">
                <input
                  type="text"
                  value={formData.qualification}
                  onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
                />
              </FormField>

              <FormField label="Specialization">
                <input
                  type="text"
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  placeholder="e.g. Distributed Systems"
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Institutional Email" required>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="faculty@nitraichur.ac.in"
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
                />
              </FormField>

              <FormField label="Phone Number">
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 98450 11223"
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
                />
              </FormField>
            </div>

            <FormField label="Courses Taught (comma separated)">
              <input
                type="text"
                value={formData.subjects}
                onChange={(e) => setFormData({ ...formData, subjects: e.target.value })}
                placeholder="e.g. Operating Systems, Distributed Databases"
                className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
              />
            </FormField>

            <div className="grid grid-cols-3 gap-3">
              <FormField label="Experience (Yrs)">
                <input
                  type="number"
                  value={formData.experienceYears}
                  onChange={(e) =>
                    setFormData({ ...formData, experienceYears: Number(e.target.value) })
                  }
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
                />
              </FormField>
              <FormField label="Office Room">
                <input
                  type="text"
                  value={formData.officeRoom}
                  onChange={(e) => setFormData({ ...formData, officeRoom: e.target.value })}
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
                />
              </FormField>
              <FormField label="Publications">
                <input
                  type="number"
                  value={formData.publicationsCount}
                  onChange={(e) =>
                    setFormData({ ...formData, publicationsCount: Number(e.target.value) })
                  }
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
                />
              </FormField>
            </div>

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
                Save Profile
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </StaggerGroup>
  );
}
