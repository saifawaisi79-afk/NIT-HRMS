"use client";

import React, { useState, useMemo } from "react";
import {
  Users,
  Search,
  Plus,
  Mail,
  Phone,
  BookOpen,
  CalendarCheck,
  Award,
  FileText,
  UserCheck,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { FacultyMember } from "@/lib/data/cse-demo-data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";

export default function FacultyPage() {
  const { facultyList, addFaculty } = useDepartment();

  const [activeTab, setActiveTab] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyMember | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form state for adding faculty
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
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    officeRoom: "CS-310",
    specialization: "",
    joiningDate: "2026-08-01",
    publicationsCount: 2,
  });

  // Filtered list
  const filteredFaculty = useMemo(() => {
    return facultyList.filter((f) => {
      const matchesTab =
        activeTab === "All" ||
        (activeTab === "Professors" && f.designation === "Professor") ||
        (activeTab === "Associate Professors" && f.designation === "Associate Professor") ||
        (activeTab === "Assistant Professors" && f.designation === "Assistant Professor") ||
        (activeTab === "Guest Faculty" && f.designation === "Guest Faculty");

      const q = searchQuery.toLowerCase();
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
      subjects: formData.subjects.split(",").map((s) => s.trim()).filter(Boolean),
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
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      officeRoom: "CS-310",
      specialization: "",
      joiningDate: "2026-08-01",
      publicationsCount: 2,
    });
  };

  const getDesignationBadgeVariant = (designation: string) => {
    switch (designation) {
      case "Professor":
        return "brand";
      case "Associate Professor":
        return "info";
      case "Assistant Professor":
        return "neutral";
      case "Guest Faculty":
        return "warning";
      default:
        return "neutral";
    }
  };

  return (
    <div className="space-y-5 animate-fade-in text-slate-800">
      <Breadcrumbs items={[{ label: "Academics" }, { label: "Faculty Registry", href: "/faculty" }]} />

      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Faculty Registry</h1>
            <Badge variant="brand">Department of Computer Science & Engineering</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Teaching staff profiles, designation hierarchy, workload distribution, and publications
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => setIsAddModalOpen(true)}
          leftIcon={<Plus className="w-3.5 h-3.5" />}
        >
          Add Faculty Member
        </Button>
      </div>

      {/* Cadre Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-500">Department Cadre</span>
            <span className="text-[10px] font-semibold text-slate-400">AY 2026-27</span>
          </div>
          <p className="text-xl font-bold text-slate-900 mt-1 tabular-nums">{facultyList.length} Faculty</p>
          <div className="mt-2 flex items-center gap-3 text-xs text-slate-600">
            <span>
              <strong className="text-slate-800">
                {facultyList.filter((f) => f.designation === "Professor").length}
              </strong>{" "}
              Professors
            </span>
            <span>•</span>
            <span>
              <strong className="text-slate-800">
                {facultyList.filter((f) => f.designation === "Associate Professor").length}
              </strong>{" "}
              Assoc.
            </span>
            <span>•</span>
            <span>
              <strong className="text-slate-800">
                {facultyList.filter((f) => f.designation === "Assistant Professor").length}
              </strong>{" "}
              Asst.
            </span>
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-500">Research & Scholarship</span>
            <span className="text-[10px] font-semibold text-slate-400">Indexed</span>
          </div>
          <p className="text-xl font-bold text-slate-900 mt-1 tabular-nums">
            {facultyList.reduce((acc, f) => acc + (f.publicationsCount || 0), 0)} Publications
          </p>
          <p className="mt-2 text-xs text-slate-600">
            Scopus, IEEE, and ACM conference proceedings across all cadres
          </p>
        </div>

        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-500">Curriculum Delivery</span>
            <span className="text-[10px] font-semibold text-emerald-600 font-medium">96.8% Target</span>
          </div>
          <p className="text-xl font-bold text-slate-900 mt-1 tabular-nums">98.4% On Schedule</p>
          <p className="mt-2 text-xs text-slate-600">
            Regular syllabus completion rate across Semesters 1 through 8
          </p>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {["All", "Professors", "Associate Professors", "Assistant Professors", "Guest Faculty"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition whitespace-nowrap ${
                activeTab === tab
                  ? "bg-brand-50 text-brand-700 font-medium border border-brand-200"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {tab === "All" ? "All Faculty" : tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search faculty, subject, specialization..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-slate-500"
          />
        </div>
      </div>

      {/* Main Faculty Table */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Faculty Name</th>
                <th className="py-2.5 px-3">Employee ID</th>
                <th className="py-2.5 px-3">Designation</th>
                <th className="py-2.5 px-3">Primary Subject</th>
                <th className="py-2.5 px-3">Contact</th>
                <th className="py-2.5 px-3 text-right">Experience</th>
                <th className="py-2.5 px-3 text-right">Attendance</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredFaculty.map((f) => (
                <tr
                  key={f.id}
                  className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                  onClick={() => setSelectedFaculty(f)}
                >
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={f.avatar}
                        alt={f.name}
                        className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-200"
                      />
                      <div>
                        <p className="font-semibold text-slate-900">{f.name}</p>
                        <p className="text-[10px] text-slate-500">{f.qualification}</p>
                      </div>
                    </div>
                  </td>

                  <td className="py-2.5 px-3 text-slate-700 font-mono text-[11px]">{f.empId}</td>

                  <td className="py-2.5 px-3">
                    <Badge variant={getDesignationBadgeVariant(f.designation) as any}>
                      {f.designation}
                    </Badge>
                  </td>

                  <td className="py-2.5 px-3">
                    <span className="font-medium text-slate-800">{f.subjects[0] || "Core"}</span>
                    {f.subjects.length > 1 && (
                      <span className="ml-1 text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600">
                        +{f.subjects.length - 1}
                      </span>
                    )}
                  </td>

                  <td className="py-2.5 px-3 text-slate-600">
                    <p className="tabular-nums">{f.phone}</p>
                    <p className="text-[10px] text-slate-400">{f.email}</p>
                  </td>

                  <td className="py-2.5 px-3 text-right text-slate-800 tabular-nums">
                    {f.experienceYears} yrs
                  </td>

                  <td className="py-2.5 px-3 text-right tabular-nums">
                    <Badge variant="success" dot>
                      {f.attendanceRate}%
                    </Badge>
                  </td>

                  <td className="py-2.5 px-3">
                    <Badge variant={f.status === "Active" ? "success" : "warning"}>
                      {f.status}
                    </Badge>
                  </td>

                  <td className="py-2.5 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => setSelectedFaculty(f)}
                      className="px-2 py-1 text-xs font-medium text-brand hover:underline"
                    >
                      Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredFaculty.length === 0 && (
          <EmptyState
            icon={Users}
            title="No faculty members found"
            description="Adjust your search criteria or switch designation category."
            action={{
              label: "Reset Search",
              onClick: () => {
                setSearchQuery("");
                setActiveTab("All");
              },
            }}
          />
        )}
      </div>

      {/* Faculty Profile Modal */}
      {selectedFaculty && (
        <Modal
          isOpen={!!selectedFaculty}
          onClose={() => setSelectedFaculty(null)}
          title={`Faculty Profile: ${selectedFaculty.name}`}
          size="lg"
          footer={
            <Button variant="secondary" size="sm" onClick={() => setSelectedFaculty(null)}>
              Close
            </Button>
          }
        >
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
              <img
                src={selectedFaculty.avatar}
                alt={selectedFaculty.name}
                className="w-14 h-14 rounded-full object-cover ring-1 ring-slate-200"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    {selectedFaculty.empId}
                  </span>
                  <Badge variant={getDesignationBadgeVariant(selectedFaculty.designation) as any}>
                    {selectedFaculty.designation}
                  </Badge>
                  <span className="text-slate-500 font-medium">Room {selectedFaculty.officeRoom}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">{selectedFaculty.name}</h3>
                <p className="text-xs text-slate-500">
                  {selectedFaculty.qualification} • Department of Computer Science & Engineering
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Specialization & Research Focus
              </h4>
              <p className="p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-700">
                {selectedFaculty.specialization || "Computer Systems, Algorithms and Software Engineering"}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
                <p className="text-[10px] text-slate-500 font-medium">Academic Experience</p>
                <p className="text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                  {selectedFaculty.experienceYears} Years
                </p>
              </div>
              <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
                <p className="text-[10px] text-slate-500 font-medium">Lecture Attendance</p>
                <p className="text-base font-bold text-emerald-700 mt-0.5 tabular-nums">
                  {selectedFaculty.attendanceRate}%
                </p>
              </div>
              <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
                <p className="text-[10px] text-slate-500 font-medium">Publications</p>
                <p className="text-base font-bold text-brand mt-0.5 tabular-nums">
                  {selectedFaculty.publicationsCount} Papers
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Communication & Office
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded border border-slate-200">
                  <p className="text-[10px] text-slate-500">Institutional Email</p>
                  <p className="font-semibold text-slate-800">{selectedFaculty.email}</p>
                </div>
                <div className="p-2.5 rounded border border-slate-200">
                  <p className="text-[10px] text-slate-500">Contact Number</p>
                  <p className="font-semibold text-slate-800 tabular-nums">{selectedFaculty.phone}</p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Courses Taught
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedFaculty.subjects.map((sub, idx) => (
                  <Badge key={idx} variant="neutral">
                    {sub}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Faculty Modal */}
      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Add New Faculty Member"
          size="md"
        >
          <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Dr. Kavita Sharma"
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs focus:outline-none focus:border-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Designation</label>
                <select
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value as any })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs bg-white focus:outline-none focus:border-slate-500"
                >
                  <option value="Professor">Professor</option>
                  <option value="Associate Professor">Associate Professor</option>
                  <option value="Assistant Professor">Assistant Professor</option>
                  <option value="Guest Faculty">Guest Faculty</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Qualifications</label>
                <input
                  type="text"
                  value={formData.qualification}
                  onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                  placeholder="e.g. Ph.D (IISc), M.Tech"
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs focus:outline-none focus:border-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Specialization</label>
                <input
                  type="text"
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  placeholder="e.g. Distributed Systems"
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs focus:outline-none focus:border-slate-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Institutional Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="faculty@nitcampus.ac.in"
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs focus:outline-none focus:border-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Phone Number</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 98450 11223"
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs focus:outline-none focus:border-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1">Courses Taught (comma separated)</label>
              <input
                type="text"
                value={formData.subjects}
                onChange={(e) => setFormData({ ...formData, subjects: e.target.value })}
                placeholder="e.g. Operating Systems, Distributed Databases"
                className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs focus:outline-none focus:border-slate-500"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Experience (Yrs)</label>
                <input
                  type="number"
                  value={formData.experienceYears}
                  onChange={(e) => setFormData({ ...formData, experienceYears: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs focus:outline-none focus:border-slate-500"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-medium mb-1">Office Room</label>
                <input
                  type="text"
                  value={formData.officeRoom}
                  onChange={(e) => setFormData({ ...formData, officeRoom: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs focus:outline-none focus:border-slate-500"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-medium mb-1">Publications</label>
                <input
                  type="number"
                  value={formData.publicationsCount}
                  onChange={(e) => setFormData({ ...formData, publicationsCount: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs focus:outline-none focus:border-slate-500"
                />
              </div>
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
                Save Profile
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
