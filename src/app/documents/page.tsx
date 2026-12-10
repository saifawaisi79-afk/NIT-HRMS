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
    <div className="space-y-5 animate-fade-in text-slate-800">
      <Breadcrumbs items={[{ label: "Administration" }, { label: "Central Document Repository", href: "/documents" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Central Digital Document Repository
            </h1>
            <Badge variant="brand">Department Archives</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Downloadable official certificates, curriculum schemes, institutional compliance reports, and forms
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => showToast("Upload Prompt", "Select PDF file from device to upload to department vault.")}
          leftIcon={<Upload className="w-3.5 h-3.5" />}
        >
          Upload Document
        </Button>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search documents by title..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md outline-none focus:border-slate-500"
            />
          </div>

          <div className="flex items-center gap-1 text-xs flex-wrap">
            {["All", "Student Services", "Curriculum", "Accreditation"].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 font-medium rounded-md transition ${
                  categoryFilter === cat
                    ? "bg-brand-50 text-brand-700 font-medium border border-brand-200"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px] font-semibold">
                <th className="py-2.5 px-3">Document Title</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Format</th>
                <th className="py-2.5 px-3">File Size</th>
                <th className="py-2.5 px-3">Uploaded By</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDocs.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-slate-900 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-brand shrink-0" />
                    <span>{doc.title}</span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700">
                      {doc.category}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono font-medium text-slate-600">{doc.format}</td>
                  <td className="py-2.5 px-3 text-slate-500 tabular-nums">{doc.size}</td>
                  <td className="py-2.5 px-3 text-slate-700">{doc.uploadedBy}</td>
                  <td className="py-2.5 px-3 text-slate-500 text-[11px] tabular-nums">{doc.date}</td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      onClick={() => showToast("Downloading Document", `${doc.title} initiated.`)}
                      className="px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-50 text-slate-700 text-[11px] font-medium transition inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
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
