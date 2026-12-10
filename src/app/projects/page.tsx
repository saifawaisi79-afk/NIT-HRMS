"use client";

import React, { useState } from "react";
import {
  Rocket,
  Plus,
  Github,
  ExternalLink,
  Users,
  Search,
  CheckCircle,
  Filter,
  X,
  Code2,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { ProjectItem } from "@/lib/data/cse-demo-data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";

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

  const filteredProjects = projects.filter((p) => {
    const matchDomain = selectedDomain === "All" || p.domain.includes(selectedDomain);
    const matchQuery =
      !searchQuery ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.techStack.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.guide.toLowerCase().includes(searchQuery.toLowerCase());
    return matchDomain && matchQuery;
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) return;
    addProject({
      ...formData,
      team: formData.team.split(",").map((t) => t.trim()),
      teamUsns: formData.teamUsns.split(",").map((u) => u.trim()),
    });
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-5 animate-fade-in text-slate-800">
      <Breadcrumbs items={[{ label: "Academics" }, { label: "Capstone & Research Projects", href: "/projects" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Capstone &amp; Research Projects
            </h1>
            <Badge variant="brand">Major Projects &amp; Innovations</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Final year capstone engineering projects, faculty guide assignments, milestones, and repositories
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setIsAddModalOpen(true)}
          leftIcon={<Plus className="w-3.5 h-3.5" />}
        >
          Register Project
        </Button>
      </div>

      {/* Domain Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {domains.map((dom) => (
            <button
              key={dom}
              onClick={() => setSelectedDomain(dom)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition whitespace-nowrap ${
                selectedDomain === dom
                  ? "bg-brand-50 text-brand-700 font-medium border border-brand-200"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {dom === "All" ? "All Domains" : dom}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tech stack, title..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md outline-none focus:border-slate-500"
          />
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredProjects.map((p) => (
          <div
            key={p.id}
            className="p-4 rounded-lg bg-white border border-slate-200 hover:border-slate-300 transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {p.domain}
                </span>
                <Badge variant={p.status === "Completed" ? "success" : "warning"}>
                  {p.status}
                </Badge>
              </div>

              <h3 className="font-bold text-sm text-slate-900 mt-2 line-clamp-2">{p.title}</h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">{p.abstract}</p>

              <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-1.5 text-xs">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-semibold">Tech:</span>
                  <span className="font-mono text-slate-700 text-[11px] font-medium ml-1.5">{p.techStack}</span>
                </div>

                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-semibold">Guide:</span>
                  <span className="text-slate-800 font-medium ml-1.5">{p.guide}</span>
                </div>

                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-semibold">Team:</span>
                  <span className="text-slate-700 ml-1.5">{p.team.join(", ")}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-2.5 border-t border-slate-100">
              <div className="flex items-center justify-between text-[10px] font-medium text-slate-500 mb-1">
                <span>Progress Milestone</span>
                <span className="text-brand font-bold tabular-nums">{p.progressPercent}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden mb-3">
                <div
                  className="h-full bg-brand rounded-full transition-all duration-300"
                  style={{ width: `${p.progressPercent}%` }}
                />
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={p.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 flex items-center justify-center gap-1.5 py-1 text-xs font-medium rounded border border-slate-200 hover:bg-slate-50 text-slate-700 transition"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>GitHub</span>
                </a>
                {p.demoUrl && (
                  <a
                    href={p.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 flex items-center justify-center gap-1.5 py-1 text-xs font-medium rounded bg-brand-600 hover:bg-brand-700 text-white transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Demo</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <EmptyState
          icon={Rocket}
          title="No capstone projects match criteria"
          description="Adjust your search query or domain filter."
        />
      )}

      {/* Add Project Modal */}
      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Register Capstone Project"
          size="md"
        >
          <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-slate-700 font-medium mb-1">Project Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Real-Time Autonomous Fleet Telemetry"
                className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Domain</label>
                <input
                  type="text"
                  value={formData.domain}
                  onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                  placeholder="e.g. Autonomous AI"
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Faculty Guide</label>
                <select
                  value={formData.guide}
                  onChange={(e) => setFormData({ ...formData, guide: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs bg-white outline-none focus:border-slate-500"
                >
                  {facultyList.map((f) => (
                    <option key={f.id} value={`${f.name} (${f.designation})`}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Team Members (comma separated)</label>
                <input
                  type="text"
                  value={formData.team}
                  onChange={(e) => setFormData({ ...formData, team: e.target.value })}
                  placeholder="Aarav Sharma, Rohan Verma"
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Tech Stack</label>
                <input
                  type="text"
                  value={formData.techStack}
                  onChange={(e) => setFormData({ ...formData, techStack: e.target.value })}
                  placeholder="e.g. PyTorch, Next.js, FastAPI"
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1">Project Abstract</label>
              <textarea
                rows={3}
                value={formData.abstract}
                onChange={(e) => setFormData({ ...formData, abstract: e.target.value })}
                placeholder="Brief summary of engineering challenge and solution..."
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
                Register Project
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
