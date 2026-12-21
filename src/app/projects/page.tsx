"use client";

import React, { useMemo, useState } from "react";
import { Rocket, Plus, Github, ExternalLink, Search } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { ProjectItem } from "@/lib/data/cse-demo-data";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { Tabs } from "@/components/ui/Tabs";
import { Modal } from "@/components/ui/Modal";
import { FormField } from "@/components/ui/FormField";
import { EmptyState } from "@/components/ui/EmptyState";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";

export default function ProjectsPage() {
  const { projects, addProject, facultyList } = useDepartment();

  const [selectedDomain, setSelectedDomain] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    team: "Aarav Sharma, Rohan Verma",
    teamUsns: "1NT23CS001, 1NT23CS003",
    guide: "Dr. Ramesh Kumar (Professor & HOD)",
    domain: "Artificial Intelligence",
    techStack: "PyTorch, Next.js, FastAPI",
    abstract: "",
    status: "Development" as ProjectItem["status"],
    githubUrl: "https://github.com/nit-cse/project",
    demoUrl: "https://demo.nitcampus.ac.in",
    progressPercent: 50,
  });

  const domains = [
    "All",
    "Artificial Intelligence & Robotics",
    "Web3 & Blockchain",
    "Healthcare AI / Computer Vision",
    "Cloud & DevOps",
  ];

  const filteredProjects = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return projects.filter((p) => {
      const matchDomain = selectedDomain === "All" || p.domain.includes(selectedDomain);
      const matchQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.techStack.toLowerCase().includes(q) ||
        p.guide.toLowerCase().includes(q);
      return matchDomain && matchQuery;
    });
  }, [projects, selectedDomain, searchQuery]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) return;
    addProject({
      ...formData,
      team: formData.team.split(",").map((t) => t.trim()),
      teamUsns: formData.teamUsns.split(",").map((u) => u.trim()),
    });
    setIsAddModalOpen(false);
    setFormData((prev) => ({ ...prev, title: "", abstract: "" }));
  };

  return (
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Campus" }, { label: "Capstone & Research Projects" }]}
          title="Capstone & Research Projects"
          subtitle="Final-year capstone engineering projects, faculty guides, milestones, and source repositories."
          meta={<Badge variant="brand">Major Projects &amp; Innovations</Badge>}
          actions={
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsAddModalOpen(true)}
              icon={Plus}
            >
              Register Project
            </Button>
          }
        />
      </StaggerItem>

      <StaggerItem>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <Tabs
            items={domains.map((dom) => ({
              id: dom,
              label: dom === "All" ? "All Domains" : dom,
            }))}
            activeId={selectedDomain}
            onChange={setSelectedDomain}
            layoutId="projects-domain-tabs"
          />

          <div className="relative w-full lg:w-64">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tech stack, title..."
              className="w-full h-9 pl-8 pr-3 text-xs text-neutral-900 bg-surface border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] placeholder:text-neutral-400"
            />
          </div>
        </div>
      </StaggerItem>

      <StaggerItem>
        {filteredProjects.length === 0 ? (
          <EmptyState
            icon={Rocket}
            title="No matching capstone projects"
            description="Adjust your research domain filter or search keyword."
            action={{
              label: "Reset Filters",
              onClick: () => {
                setSelectedDomain("All");
                setSearchQuery("");
              },
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProjects.map((p) => (
              <div
                key={p.id}
                className="bento-card p-5 bg-surface flex flex-col justify-between gap-4 hover:border-brand-500/70 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant="neutral">{p.domain}</Badge>
                    <StatusDot
                      variant={p.status === "Completed" ? "success" : "warning"}
                      label={p.status}
                    />
                  </div>

                  <h3 className="text-base font-serif font-medium text-neutral-900 mt-3 line-clamp-2">
                    {p.title}
                  </h3>
                  <p className="text-xs text-neutral-500 mt-1 line-clamp-2 leading-relaxed">
                    {p.abstract}
                  </p>

                  <div className="mt-3 pt-3 border-t border-border-subtle space-y-1.5 text-xs">
                    <div>
                      <span className="overline-label text-neutral-400">Tech: </span>
                      <span className="font-mono text-neutral-700 text-[11px] font-medium">
                        {p.techStack}
                      </span>
                    </div>
                    <div>
                      <span className="overline-label text-neutral-400">Guide: </span>
                      <span className="text-neutral-800 font-medium">{p.guide}</span>
                    </div>
                    <div>
                      <span className="overline-label text-neutral-400">Team: </span>
                      <span className="text-neutral-700">{p.team.join(", ")}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-border-subtle space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-neutral-500 mb-1.5">
                      <span>Milestone progress</span>
                      <span className="font-mono text-brand-700 font-semibold tabular-nums">
                        {p.progressPercent}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-neutral-100 overflow-hidden">
                      <div
                        className="h-full bg-brand-600 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, p.progressPercent)}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={p.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 flex items-center justify-center gap-1.5 h-8 text-xs font-medium rounded-[8px] border border-border-subtle bg-surface hover:bg-surface-subtle text-neutral-700 transition-colors"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>GitHub</span>
                    </a>
                    {p.demoUrl && (
                      <a
                        href={p.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex-1 flex items-center justify-center gap-1.5 h-8 text-xs font-medium rounded-[8px] bg-brand-700 hover:bg-brand-800 text-white transition-all duration-150 active:scale-[0.98]"
                      >
                        <ExternalLink className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        <span>Demo</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </StaggerItem>

      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Register Capstone Project"
          size="md"
        >
          <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
            <FormField label="Project Title" required>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Real-Time Autonomous Fleet Telemetry"
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600"
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Domain">
                <input
                  type="text"
                  value={formData.domain}
                  onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                  placeholder="e.g. Autonomous AI"
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600"
                />
              </FormField>

              <FormField label="Faculty Guide">
                <select
                  value={formData.guide}
                  onChange={(e) => setFormData({ ...formData, guide: e.target.value })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600"
                >
                  {facultyList.map((f) => (
                    <option key={f.id} value={`${f.name} (${f.designation})`}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Team Members (comma separated)">
                <input
                  type="text"
                  value={formData.team}
                  onChange={(e) => setFormData({ ...formData, team: e.target.value })}
                  placeholder="Aarav Sharma, Rohan Verma"
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600"
                />
              </FormField>

              <FormField label="Tech Stack">
                <input
                  type="text"
                  value={formData.techStack}
                  onChange={(e) => setFormData({ ...formData, techStack: e.target.value })}
                  placeholder="e.g. PyTorch, Next.js, FastAPI"
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600"
                />
              </FormField>
            </div>

            <FormField label="Project Abstract">
              <textarea
                rows={3}
                value={formData.abstract}
                onChange={(e) => setFormData({ ...formData, abstract: e.target.value })}
                placeholder="Brief summary of engineering challenge and solution..."
                className="w-full p-2.5 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600 leading-relaxed"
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
                Register Project
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </StaggerGroup>
  );
}
