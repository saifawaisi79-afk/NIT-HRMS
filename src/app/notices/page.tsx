"use client";

import React, { useState } from "react";
import {
  BellRing,
  Plus,
  Search,
  Calendar,
  AlertCircle,
  FileText,
  Download,
  Users,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { NoticeItem } from "@/lib/data/cse-demo-data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";

export default function NoticesPage() {
  const { notices, addNotice, showToast } = useDepartment();

  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Notice form
  const [formData, setFormData] = useState({
    title: "",
    category: "Academic" as NoticeItem["category"],
    description: "",
    publishedBy: "HOD Office & Dean",
    targetAudience: "All" as NoticeItem["targetAudience"],
    priority: "Normal" as NoticeItem["priority"],
    attachmentName: "",
  });

  const categories = ["All", "Academic", "Examination", "Placement", "Event", "Holiday", "Urgent"];

  const filteredNotices = notices.filter((n) => {
    const matchCat = selectedCategory === "All" || n.category === selectedCategory;
    const matchQuery =
      !searchQuery ||
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchQuery;
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) return;
    addNotice(formData);
    setIsAddModalOpen(false);
    setFormData({
      title: "",
      category: "Academic",
      description: "",
      publishedBy: "HOD Office & Dean",
      targetAudience: "All",
      priority: "Normal",
      attachmentName: "",
    });
  };

  return (
    <div className="space-y-5 animate-fade-in text-neutral-800">
      <Breadcrumbs items={[{ label: "Operations" }, { label: "Official Circulars & Notices", href: "/notices" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="page-title text-neutral-900">
              Official Notice Board
            </h1>
            <Badge variant="brand">Registrar &amp; Dean Academic</Badge>
          </div>
          <p className="text-xs text-neutral-500 mt-1">
            Department circulars, examination schedules, placement bulletins, and institutional directives
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          className="self-start sm:self-auto shrink-0"
          onClick={() => setIsAddModalOpen(true)}
          leftIcon={<Plus className="w-3.5 h-3.5" />}
        >
          Publish Circular
        </Button>
      </div>

      {/* Category Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-[6px] border transition-colors whitespace-nowrap ${selectedCategory === cat
                ? "bg-brand-50 text-brand-700 border-brand-100"
                : "border-transparent text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100"
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search circulars..."
            className="w-full pl-8 pr-3 py-1.5 text-xs text-neutral-900 bg-surface border border-neutral-200 rounded-[6px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] placeholder:text-neutral-400 transition-colors"
          />
        </div>
      </div>

      {/* Notices List */}
      <div className="space-y-3">
        {filteredNotices.map((notice) => (
          <div
            key={notice.id}
            className="p-4 rounded-[10px] bg-surface border border-neutral-200 hover:border-neutral-300 transition-colors"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={
                    notice.priority === "Urgent"
                      ? "danger"
                      : notice.priority === "High"
                        ? "warning"
                        : "neutral"
                  }
                  dot
                >
                  {notice.priority}
                </Badge>
                <Badge variant="neutral">{notice.category}</Badge>
                <span className="text-xs text-neutral-500">
                  Target: {notice.targetAudience}
                </span>
              </div>

              <span className="text-xs text-neutral-500 tabular-nums flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                Published {notice.publishedDate}
              </span>
            </div>

            <h3 className="card-title text-neutral-900 mt-2">{notice.title}</h3>
            <p className="text-xs text-neutral-600 mt-1 leading-relaxed">{notice.description}</p>

            <div className="mt-3 pt-2.5 border-t border-neutral-100 flex items-center justify-between text-xs">
              <span className="text-neutral-500">
                Issued by: <strong className="text-neutral-800 font-medium">{notice.publishedBy}</strong>
              </span>

              {notice.attachmentName ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => showToast("Downloading Attachment", notice.attachmentName || "")}
                  leftIcon={<Download className="w-3.5 h-3.5" />}
                >
                  {notice.attachmentName}
                </Button>
              ) : (
                <span className="text-[11px] text-neutral-400">Official Circular</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredNotices.length === 0 && (
        <EmptyState
          icon={BellRing}
          title="No circulars found"
          description="Try adjusting your category filter or search query."
        />
      )}

      {/* Add Notice Modal */}
      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Publish Department Circular"
          size="md"
        >
          <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-neutral-700 font-medium mb-1">Circular Headline</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Schedule for Mid-Term Continuous Internal Evaluation"
                className="w-full px-3 py-2 border border-neutral-200 rounded-[6px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] placeholder:text-neutral-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-[6px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
                >
                  <option value="Academic">Academic</option>
                  <option value="Examination">Examination</option>
                  <option value="Placement">Placement</option>
                  <option value="Event">Event</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Priority</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-[6px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
                >
                  <option value="Normal">Normal</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Target Audience</label>
                <select
                  value={formData.targetAudience}
                  onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value as any })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-[6px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
                >
                  <option value="All">All Department</option>
                  <option value="Faculty">Faculty Only</option>
                  <option value="Students">Students Only</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-neutral-700 font-medium mb-1">Circular Content</label>
              <textarea
                rows={4}
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter official circular details, instructions, and dates..."
                className="w-full px-3 py-2 border border-neutral-200 rounded-[6px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] leading-relaxed placeholder:text-neutral-400"
              />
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
                Publish Circular
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
