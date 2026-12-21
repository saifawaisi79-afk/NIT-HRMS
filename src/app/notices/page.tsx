"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BellRing, Plus, Search, Calendar, Download } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { NoticeItem } from "@/lib/data/cse-demo-data";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { Tabs } from "@/components/ui/Tabs";
import { Modal } from "@/components/ui/Modal";
import { FormField } from "@/components/ui/FormField";
import { EmptyState } from "@/components/ui/EmptyState";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";
import { formatShortDate } from "@/lib/tokens";
import { MOTION_TRANSITIONS } from "@/lib/motion";

export default function NoticesPage() {
  const prefersReduced = useReducedMotion();
  const { notices, addNotice, activePortal, showToast } = useDepartment();

  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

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

  const filteredNotices = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return notices.filter((n) => {
      const matchCat = selectedCategory === "All" || n.category === selectedCategory;
      const matchQuery =
        !q || n.title.toLowerCase().includes(q) || n.description.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [notices, selectedCategory, searchQuery]);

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
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Campus" }, { label: "Official Circulars & Notices" }]}
          title="Official Notice Board"
          subtitle="Department circulars, examination schedules, placement bulletins, and institutional directives."
          meta={<Badge variant="brand">Registrar &amp; Dean Academic</Badge>}
          actions={
            activePortal !== "Student" ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAddModalOpen(true)}
                icon={Plus}
              >
                Publish Circular
              </Button>
            ) : undefined
          }
        />
      </StaggerItem>

      <StaggerItem>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <Tabs
            items={categories.map((cat) => ({ id: cat, label: cat }))}
            activeId={selectedCategory}
            onChange={setSelectedCategory}
            layoutId="notices-cat-tabs"
          />

          <div className="relative w-full lg:w-64">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search circulars..."
              className="w-full h-9 pl-8 pr-3 text-xs text-neutral-900 bg-surface border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] placeholder:text-neutral-400"
            />
          </div>
        </div>
      </StaggerItem>

      <StaggerItem>
        {filteredNotices.length === 0 ? (
          <EmptyState
            icon={BellRing}
            title="No circulars found"
            description="Try adjusting your category filter or search query."
          />
        ) : (
          <div className="space-y-3.5">
            <AnimatePresence initial={false} mode="popLayout">
              {filteredNotices.map((notice) => (
                <motion.article
                  key={notice.id}
                  layout={!prefersReduced}
                  initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                  transition={MOTION_TRANSITIONS.enter}
                  className="bento-card p-5 bg-surface hover:border-brand-500/70 transition-colors"
                >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <StatusDot
                      variant={
                        notice.priority === "Urgent"
                          ? "danger"
                          : notice.priority === "High"
                            ? "warning"
                            : "neutral"
                      }
                      label={notice.priority}
                    />
                    <Badge variant="neutral">{notice.category}</Badge>
                    <span className="text-xs text-neutral-500">Target: {notice.targetAudience}</span>
                  </div>

                  <span className="text-xs text-neutral-500 tabular-nums flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                    Published {formatShortDate(notice.publishedDate)}
                  </span>
                </div>

                <h3 className="text-base font-serif font-medium text-neutral-900 mt-2.5">
                  {notice.title}
                </h3>
                <p className="text-xs text-neutral-600 mt-1.5 leading-relaxed">
                  {notice.description}
                </p>

                <div className="mt-4 pt-3 border-t border-border-subtle flex items-center justify-between text-xs">
                  <span className="text-neutral-500">
                    Issued by:{" "}
                    <strong className="text-neutral-800 font-medium">{notice.publishedBy}</strong>
                  </span>

                  {notice.attachmentName ? (
                    <Button
                      variant="secondary"
                      size="xs"
                      onClick={() =>
                        showToast("Downloading Attachment", notice.attachmentName || "")
                      }
                      icon={Download}
                    >
                      {notice.attachmentName}
                    </Button>
                  ) : (
                    <span className="text-[11px] text-neutral-400">Official Circular</span>
                  )}
                </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        )}
      </StaggerItem>

      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Publish Department Circular"
          size="md"
        >
          <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
            <FormField label="Circular Headline" required>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Schedule for Mid-Term Continuous Internal Evaluation"
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600"
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <FormField label="Category">
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value as NoticeItem["category"] })
                  }
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600"
                >
                  <option value="Academic">Academic</option>
                  <option value="Examination">Examination</option>
                  <option value="Placement">Placement</option>
                  <option value="Event">Event</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </FormField>

              <FormField label="Priority">
                <select
                  value={formData.priority}
                  onChange={(e) =>
                    setFormData({ ...formData, priority: e.target.value as NoticeItem["priority"] })
                  }
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600"
                >
                  <option value="Normal">Normal</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </FormField>

              <FormField label="Target Audience">
                <select
                  value={formData.targetAudience}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      targetAudience: e.target.value as NoticeItem["targetAudience"],
                    })
                  }
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600"
                >
                  <option value="All">All Department</option>
                  <option value="Faculty">Faculty Only</option>
                  <option value="Students">Students Only</option>
                </select>
              </FormField>
            </div>

            <FormField label="Circular Content" required>
              <textarea
                rows={4}
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter official circular details, instructions, and dates..."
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
                Publish Circular
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </StaggerGroup>
  );
}
