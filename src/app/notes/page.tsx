"use client";

import React, { useState } from "react";
import {
  FolderDown,
  Plus,
  Search,
  FileText,
  Download,
  Video,
  FileCode,
  BookOpen,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { StudyMaterialItem } from "@/lib/data/cse-demo-data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";

export default function NotesPage() {
  const { materials, addStudyMaterial, subjects, showToast } = useDepartment();

  const [selectedSem, setSelectedSem] = useState<number | "All">("All");
  const [selectedModule, setSelectedModule] = useState<number | "All">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    subjectCode: "CS501",
    subjectName: "Database Management Systems",
    semester: 5,
    module: 1,
    fileType: "PDF" as StudyMaterialItem["fileType"],
    fileSize: "3.5 MB",
    facultyName: "Dr. Priya Sharma",
    downloadUrl: "#",
  });

  const filteredMaterials = materials.filter((m) => {
    const matchSem = selectedSem === "All" || m.semester === selectedSem;
    const matchMod = selectedModule === "All" || m.module === selectedModule;
    const matchQuery =
      !searchQuery ||
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.subjectCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.facultyName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSem && matchMod && matchQuery;
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) return;
    addStudyMaterial(formData);
    setIsAddModalOpen(false);
  };

  const handleDownload = (title: string) => {
    showToast("Download Started", `Downloading: ${title}`);
  };

  return (
    <div className="space-y-5 animate-fade-in text-neutral-800">
      <Breadcrumbs items={[{ label: "Academics" }, { label: "Course Study Materials", href: "/notes" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="page-title">
              Department Study Material Repository
            </h1>
            <Badge variant="brand">Course Handouts</Badge>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            Module-wise lecture slides, lab manuals, past question banks, and reference notes
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          className="self-start sm:self-auto shrink-0"
          onClick={() => setIsAddModalOpen(true)}
          leftIcon={<Plus className="w-3.5 h-3.5" />}
        >
          Upload Material
        </Button>
      </div>

      {/* Filter Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 rounded-[10px] bg-surface border border-neutral-200">
        <div className="flex flex-wrap items-center gap-3">
          {/* Semester Filter */}
          <div className="flex items-center gap-1.5 text-xs text-neutral-600">
            <span className="font-medium">Semester:</span>
            <select
              value={selectedSem}
              onChange={(e) => setSelectedSem(e.target.value === "All" ? "All" : Number(e.target.value))}
              className="h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
            >
              <option value="All">All Semesters</option>
              <option value={3}>Semester 3</option>
              <option value={5}>Semester 5</option>
              <option value={7}>Semester 7</option>
            </select>
          </div>

          {/* Module Filter */}
          <div className="flex items-center gap-1.5 text-xs text-neutral-600">
            <span className="font-medium">Module:</span>
            <select
              value={selectedModule}
              onChange={(e) => setSelectedModule(e.target.value === "All" ? "All" : Number(e.target.value))}
              className="h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
            >
              <option value="All">All Modules</option>
              {[1, 2, 3, 4, 5].map((m) => (
                <option key={m} value={m}>Module {m}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search material title or course..."
            className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-neutral-900 placeholder:text-neutral-400 border border-neutral-300 rounded-[6px] outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
          />
        </div>
      </div>

      {/* Grid of Materials */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredMaterials.map((mat) => (
          <div
            key={mat.id}
            className="p-3.5 rounded-[10px] bg-surface border border-neutral-200 hover:border-brand-500 transition-colors flex items-start justify-between gap-3"
          >
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-9 h-9 rounded-[6px] bg-neutral-100 border border-neutral-200 flex items-center justify-center shrink-0 text-xs">
                {mat.fileType === "PDF" && <FileText className="w-4 h-4 text-danger" strokeWidth={1.5} />}
                {mat.fileType === "PPT" && <BookOpen className="w-4 h-4 text-warning" strokeWidth={1.5} />}
                {mat.fileType === "Video" && <Video className="w-4 h-4 text-info" strokeWidth={1.5} />}
                {mat.fileType === "Code" && <FileCode className="w-4 h-4 text-success" strokeWidth={1.5} />}
                {mat.fileType === "DOC" && <FileText className="w-4 h-4 text-brand-700" strokeWidth={1.5} />}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-mono font-semibold text-brand-700">
                    {mat.subjectCode}
                  </span>
                  <span className="text-[11px] px-1.5 py-0.5 rounded-[6px] bg-neutral-100 border border-neutral-200 text-neutral-600 font-medium leading-none">
                    Module {mat.module}
                  </span>
                  <span className="text-[11px] text-neutral-400">Sem {mat.semester}</span>
                </div>

                <h3 className="font-semibold text-xs text-neutral-900 mt-1 line-clamp-1">{mat.title}</h3>
                <p className="text-[11px] text-neutral-500 mt-0.5 tabular-nums">
                  {mat.facultyName} • {mat.fileSize} • {mat.uploadDate}
                </p>
              </div>
            </div>

            <Button
              variant="secondary"
              size="xs"
              onClick={() => handleDownload(mat.title)}
              title="Download File"
              aria-label={`Download ${mat.title}`}
              className="shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
            </Button>
          </div>
        ))}
      </div>

      {filteredMaterials.length === 0 && (
        <EmptyState
          icon={FolderDown}
          title="No study materials found"
          description="Adjust your search criteria or switch semester / module filters."
          action={{
            label: "Reset Filters",
            onClick: () => {
              setSearchQuery("");
              setSelectedSem("All");
              setSelectedModule("All");
            },
          }}
        />
      )}

      {/* Upload Modal */}
      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Upload Learning Resource"
          size="md"
        >
          <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-neutral-700 font-medium mb-1">Document / Material Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Module 2: Deadlock Prevention & Banker's Algorithm"
                className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Subject</label>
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
                      semester: sub?.semester || 5,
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
                <label className="block text-neutral-700 font-medium mb-1">Module</label>
                <select
                  value={formData.module}
                  onChange={(e) => setFormData({ ...formData, module: Number(e.target.value) })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[6px] text-xs bg-surface text-neutral-900 outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                >
                  {[1, 2, 3, 4, 5].map((m) => (
                    <option key={m} value={m}>Module {m}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-neutral-700 font-medium mb-1">Resource Type</label>
              <select
                value={formData.fileType}
                onChange={(e) => setFormData({ ...formData, fileType: e.target.value as any })}
                className="w-full h-9 px-3 border border-neutral-300 rounded-[6px] text-xs bg-surface text-neutral-900 outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
              >
                <option value="PDF">PDF Document</option>
                <option value="PPT">Presentation (PPT)</option>
                <option value="Video">Video Lecture Link</option>
                <option value="Code">Source Code / Lab Manual</option>
                <option value="DOC">Word Document</option>
              </select>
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
                Save &amp; Upload
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
