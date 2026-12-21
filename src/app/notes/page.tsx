"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  FolderDown,
  Plus,
  Search,
  FileText,
  Download,
  Video,
  FileCode,
  BookOpen,
  Eye,
  ArrowUpRight,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { StudyMaterialItem } from "@/lib/data/cse-demo-data";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { Drawer } from "@/components/ui/Drawer";
import { Modal } from "@/components/ui/Modal";
import { FormField } from "@/components/ui/FormField";
import { EmptyState } from "@/components/ui/EmptyState";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";
import { formatShortDate } from "@/lib/tokens";
import { MOTION_DISTANCES, MOTION_SPRINGS } from "@/lib/motion";

export default function NotesPage() {
  const prefersReduced = useReducedMotion();
  const { materials, addStudyMaterial, subjects, activePortal, showToast } = useDepartment();

  const [selectedSem, setSelectedSem] = useState<string>("All");
  const [selectedModule, setSelectedModule] = useState<string>("All");
  const [selectedType, setSelectedType] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewItem, setPreviewItem] = useState<StudyMaterialItem | null>(null);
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

  const filteredMaterials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return materials.filter((m) => {
      const matchSem = selectedSem === "All" || String(m.semester) === selectedSem;
      const matchMod = selectedModule === "All" || String(m.module) === selectedModule;
      const matchType = selectedType === "All" || m.fileType === selectedType;
      const matchQuery =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.subjectCode.toLowerCase().includes(q) ||
        m.facultyName.toLowerCase().includes(q);
      return matchSem && matchMod && matchType && matchQuery;
    });
  }, [materials, selectedSem, selectedModule, selectedType, searchQuery]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) return;
    addStudyMaterial(formData);
    setIsAddModalOpen(false);
    setFormData({
      title: "",
      subjectCode: "CS501",
      subjectName: "Database Management Systems",
      semester: 5,
      module: 1,
      fileType: "PDF",
      fileSize: "3.5 MB",
      facultyName: "Dr. Priya Sharma",
      downloadUrl: "#",
    });
  };

  const handleDownload = (title: string) => {
    showToast("Download Started", `Downloading: ${title}`);
  };

  const renderTypeIcon = (type: StudyMaterialItem["fileType"]) => {
    if (type === "PDF") return <FileText className="w-4 h-4 text-danger" strokeWidth={1.6} />;
    if (type === "PPT") return <BookOpen className="w-4 h-4 text-warning" strokeWidth={1.6} />;
    if (type === "Video") return <Video className="w-4 h-4 text-info" strokeWidth={1.6} />;
    if (type === "Code") return <FileCode className="w-4 h-4 text-success" strokeWidth={1.6} />;
    return <FileText className="w-4 h-4 text-brand-700" strokeWidth={1.6} />;
  };

  const typeTabs = [
    { id: "All", label: "All Formats", count: materials.length },
    { id: "PDF", label: "PDF", count: materials.filter((m) => m.fileType === "PDF").length },
    { id: "PPT", label: "Slides", count: materials.filter((m) => m.fileType === "PPT").length },
    { id: "Code", label: "Lab Code", count: materials.filter((m) => m.fileType === "Code").length },
    { id: "Video", label: "Videos", count: materials.filter((m) => m.fileType === "Video").length },
  ];

  return (
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Learning" }, { label: "Study Materials" }]}
          title="Department Study Material Repository"
          subtitle="Module-wise lecture handouts, slide decks, lab manuals, and question banks."
          meta={<Badge variant="brand">{materials.length} Resources</Badge>}
          actions={
            activePortal !== "Student" ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAddModalOpen(true)}
                icon={Plus}
              >
                Upload Material
              </Button>
            ) : undefined
          }
        />
      </StaggerItem>

      {/* Filter Bar */}
      <StaggerItem>
        <div className="space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <Tabs
              items={typeTabs}
              activeId={selectedType}
              onChange={setSelectedType}
              layoutId="notes-type-tabs"
            />

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by semester"
                value={selectedSem}
                onChange={(e) => setSelectedSem(e.target.value)}
                className="h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
              >
                <option value="All">All Semesters</option>
                <option value="3">Semester 3</option>
                <option value="5">Semester 5</option>
                <option value="7">Semester 7</option>
              </select>

              <select
                aria-label="Filter by module"
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
                className="h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
              >
                <option value="All">All Modules</option>
                {[1, 2, 3, 4, 5].map((m) => (
                  <option key={m} value={String(m)}>
                    Module {m}
                  </option>
                ))}
              </select>

              <div className="relative w-full sm:w-60">
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title or course code..."
                  className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-neutral-900 placeholder:text-neutral-400 border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
                />
              </div>
            </div>
          </div>
        </div>
      </StaggerItem>

      {/* Materials Grid */}
      <StaggerItem>
        {filteredMaterials.length === 0 ? (
          <EmptyState
            icon={FolderDown}
            title="No study materials found"
            description="Adjust your format, semester, or module filters to locate course handouts."
            action={{
              label: "Reset Filters",
              onClick: () => {
                setSearchQuery("");
                setSelectedSem("All");
                setSelectedModule("All");
                setSelectedType("All");
              },
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <AnimatePresence initial={false} mode="popLayout">
              {filteredMaterials.map((mat) => (
                <motion.div
                  key={mat.id}
                  layout={!prefersReduced}
                  initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, scale: 0.97 }}
                  whileHover={prefersReduced ? undefined : { y: MOTION_DISTANCES.hoverCardY }}
                  transition={MOTION_SPRINGS.snappy}
                  className="bento-card p-4 bg-surface hover:border-brand-500/70 hover:shadow-elevated transition-[border-color,box-shadow] duration-150 flex items-start justify-between gap-3"
                >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-[8px] bg-surface-subtle border border-border-subtle flex items-center justify-center shrink-0">
                    {renderTypeIcon(mat.fileType)}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                      <Link
                        href={`/subjects/${mat.subjectCode}`}
                        className="font-mono font-semibold text-brand-700 hover:underline"
                      >
                        {mat.subjectCode}
                      </Link>
                      <span className="text-neutral-300">·</span>
                      <Badge variant="neutral" size="sm">
                        Module {mat.module}
                      </Badge>
                      <span className="text-neutral-500">Sem {mat.semester}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPreviewItem(mat)}
                      className="text-left font-semibold text-xs text-neutral-900 hover:text-brand-700 line-clamp-1 transition-colors"
                    >
                      {mat.title}
                    </button>

                    <p className="text-[11px] text-neutral-500 tabular-nums">
                      {mat.facultyName} · {mat.fileType} · {mat.fileSize} ·{" "}
                      {formatShortDate(mat.uploadDate)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => setPreviewItem(mat)}
                    aria-label={`Preview ${mat.title}`}
                    icon={Eye}
                  />
                  <Button
                    variant="secondary"
                    size="xs"
                    onClick={() => handleDownload(mat.title)}
                    aria-label={`Download ${mat.title}`}
                    icon={Download}
                  />
                </div>
              </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </StaggerItem>

      {/* Preview Drawer */}
      <Drawer
        isOpen={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem ? previewItem.title : "Resource Preview"}
        subtitle={
          previewItem
            ? `${previewItem.subjectCode} · Module ${previewItem.module} · ${previewItem.fileType} (${previewItem.fileSize})`
            : undefined
        }
        footer={
          previewItem && (
            <div className="flex items-center justify-between w-full">
              <Link href={`/subjects/${previewItem.subjectCode}`}>
                <Button variant="ghost" size="sm" icon={ArrowUpRight}>
                  Open Course
                </Button>
              </Link>
              <Button
                variant="primary"
                size="sm"
                icon={Download}
                onClick={() => handleDownload(previewItem.title)}
              >
                Download ({previewItem.fileSize})
              </Button>
            </div>
          )
        }
      >
        {previewItem && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-[12px] bg-surface-subtle border border-border-subtle space-y-2">
              <div className="flex items-center justify-between">
                <span className="overline-label">Uploaded By</span>
                <span className="font-medium text-neutral-900">{previewItem.facultyName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="overline-label">Published</span>
                <span className="font-mono text-neutral-700">
                  {formatShortDate(previewItem.uploadDate)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="overline-label">Semester Coverage</span>
                <span className="text-neutral-700">
                  Semester {previewItem.semester} · Module {previewItem.module}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-[12px] border border-border-subtle bg-surface space-y-2">
              <span className="overline-label block">Document Summary</span>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Official lecture handout prepared for {previewItem.subjectName} (
                <span className="font-mono">{previewItem.subjectCode}</span>). Covers core VTU
                prescribed syllabus concepts, worked examples, and practice questions for Module{" "}
                {previewItem.module}.
              </p>
            </div>
          </div>
        )}
      </Drawer>

      {/* Upload Modal */}
      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Upload Learning Resource"
          size="md"
        >
          <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
            <FormField label="Document / Material Title" required>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Module 2: Deadlock Prevention & Banker's Algorithm"
                className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Subject">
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
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs bg-surface text-neutral-900 outline-none focus:border-brand-600"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.code}>
                      {s.code}: {s.name}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Module">
                <select
                  value={formData.module}
                  onChange={(e) => setFormData({ ...formData, module: Number(e.target.value) })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs bg-surface text-neutral-900 outline-none focus:border-brand-600"
                >
                  {[1, 2, 3, 4, 5].map((m) => (
                    <option key={m} value={m}>
                      Module {m}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>

            <FormField label="Resource Type">
              <select
                value={formData.fileType}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    fileType: e.target.value as StudyMaterialItem["fileType"],
                  })
                }
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs bg-surface text-neutral-900 outline-none focus:border-brand-600"
              >
                <option value="PDF">PDF Document</option>
                <option value="PPT">Presentation (PPT)</option>
                <option value="Video">Video Lecture Link</option>
                <option value="Code">Source Code / Lab Manual</option>
                <option value="DOC">Word Document</option>
              </select>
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
                Save &amp; Upload
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </StaggerGroup>
  );
}
