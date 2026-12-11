"use client";

import React, { useState } from "react";
import {
  FolderDown,
  Download,
  FileText,
  Search,
  CheckCircle2,
  Shield,
  Plus,
  Upload,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function DocumentsPage() {
  const { documents, showToast } = useDepartment();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");

  const filteredDocs = documents.filter((d) => {
    const matchesSearch = d.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "All" || d.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-5 animate-fade-in text-neutral-800">
      <Breadcrumbs items={[{ label: "Administration" }, { label: "Central Document Repository", href: "/documents" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="page-title text-neutral-900">
              Central Digital Document Repository
            </h1>
            <Badge variant="brand">Department Archives</Badge>
          </div>
          <p className="text-xs text-neutral-500 mt-1">
            Downloadable official certificates, curriculum schemes, institutional compliance reports, and forms
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          className="self-start sm:self-auto shrink-0"
          onClick={() => showToast("Upload Prompt", "Select PDF file from device to upload to department vault.")}
          leftIcon={<Upload className="w-3.5 h-3.5" />}
        >
          Upload Document
        </Button>
      </div>

      {/* Main Table Container */}
      <div className="bg-surface rounded-[10px] border border-neutral-200 p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search documents by title..."
              className="w-full pl-8 pr-3 py-1.5 text-xs text-neutral-900 bg-surface-subtle border border-neutral-200 rounded-[6px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] focus:bg-surface placeholder:text-neutral-400 transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs flex-wrap">
            {["All", "Student Services", "Curriculum", "Accreditation"].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 font-medium rounded-[6px] border transition-colors ${
                  categoryFilter === cat
                    ? "bg-brand-50 text-brand-700 border-brand-100"
                    : "bg-surface text-neutral-600 border-neutral-200 hover:bg-neutral-50 hover:text-neutral-900"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="sticky top-0 z-10 border-b border-neutral-200 bg-surface-subtle text-neutral-500 uppercase tracking-[0.06em] text-[11px] font-semibold">
              <tr>
                <th className="py-2.5 px-3 whitespace-nowrap">Document Title</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Category</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Format</th>
                <th className="py-2.5 px-3 whitespace-nowrap">File Size</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Uploaded By</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Date</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filteredDocs.map((doc) => (
                <tr key={doc.id} className="h-11 hover:bg-row-hover transition-colors">
                  <td className="py-2.5 px-3 font-medium text-neutral-900">
                    <div className="flex items-center gap-2 min-w-[220px]">
                      <FileText className="w-4 h-4 text-brand-700 shrink-0" strokeWidth={1.5} />
                      <span>{doc.title}</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <Badge variant="neutral">{doc.category}</Badge>
                  </td>
                  <td className="py-2.5 px-3 font-mono font-medium text-neutral-600 whitespace-nowrap">{doc.format}</td>
                  <td className="py-2.5 px-3 text-neutral-500 tabular-nums whitespace-nowrap">{doc.size}</td>
                  <td className="py-2.5 px-3 text-neutral-700 whitespace-nowrap">{doc.uploadedBy}</td>
                  <td className="py-2.5 px-3 text-neutral-500 text-[11px] tabular-nums whitespace-nowrap">{doc.date}</td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => showToast("Downloading Document", `${doc.title} initiated.`)}
                      leftIcon={<Download className="w-3.5 h-3.5" />}
                    >
                      Download
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredDocs.length === 0 && (
          <EmptyState
            icon={FolderDown}
            title="No documents found"
            description="Adjust your search term or category filter."
          />
        )}
      </div>
    </div>
  );
}
