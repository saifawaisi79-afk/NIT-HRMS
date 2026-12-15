"use client";

import React, { useMemo, useState } from "react";
import { FolderDown, Download, FileText, Search, Upload } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";

export default function DocumentsPage() {
  const { documents, showToast } = useDepartment();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");

  type DocRow = (typeof documents)[number];

  const filteredDocs = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return documents.filter((d) => {
      const matchesSearch = !q || d.title.toLowerCase().includes(q);
      const matchesCategory = categoryFilter === "All" || d.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [documents, searchTerm, categoryFilter]);

  const columns: DataTableColumn<DocRow>[] = [
    {
      key: "title",
      header: "Document Title",
      sortable: true,
      sortValue: (d) => d.title,
      cell: (doc) => (
        <div className="flex items-center gap-2 font-medium text-neutral-900">
          <FileText className="w-4 h-4 text-brand-700 shrink-0" strokeWidth={1.6} />
          <span>{doc.title}</span>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      cell: (doc) => <Badge variant="neutral">{doc.category}</Badge>,
    },
    {
      key: "format",
      header: "Format",
      cell: (doc) => <span className="font-mono font-medium text-neutral-600">{doc.format}</span>,
    },
    {
      key: "size",
      header: "File Size",
      align: "right",
      cell: (doc) => <span className="text-neutral-500 font-mono tabular-nums">{doc.size}</span>,
    },
    {
      key: "uploadedBy",
      header: "Uploaded By",
      cell: (doc) => <span className="text-neutral-700">{doc.uploadedBy}</span>,
    },
    {
      key: "date",
      header: "Published",
      cell: (doc) => (
        <span className="text-neutral-500 text-[11px] font-mono tabular-nums">{doc.date}</span>
      ),
    },
    {
      key: "action",
      header: "Action",
      align: "right",
      cell: (doc) => (
        <Button
          variant="secondary"
          size="xs"
          onClick={() => showToast("Downloading Document", `${doc.title} initiated.`)}
          icon={Download}
        >
          Download
        </Button>
      ),
    },
  ];

  return (
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Administration" }, { label: "Central Document Repository" }]}
          title="Central Digital Document Repository"
          subtitle="Downloadable official certificates, curriculum schemes, accreditation templates, and forms."
          meta={<Badge variant="brand">Department Archives</Badge>}
          actions={
            <Button
              variant="primary"
              size="sm"
              onClick={() =>
                showToast(
                  "Upload Prompt",
                  "Select PDF file from device to upload to department vault."
                )
              }
              icon={Upload}
            >
              Upload Document
            </Button>
          }
        />
      </StaggerItem>

      <StaggerItem className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Tabs
            items={["All", "Student Services", "Curriculum", "Accreditation"].map((cat) => ({
              id: cat,
              label: cat,
            }))}
            activeId={categoryFilter}
            onChange={setCategoryFilter}
            layoutId="documents-cat-tabs"
          />

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search documents by title..."
              className="w-full h-9 pl-8 pr-3 text-xs text-neutral-900 bg-surface border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] placeholder:text-neutral-400"
            />
          </div>
        </div>

        <DataTable
          data={filteredDocs}
          columns={columns}
          keyExtractor={(d) => d.id}
          emptyTitle="No documents found"
          emptyDescription="Adjust your search term or category filter."
        />
      </StaggerItem>
    </StaggerGroup>
  );
}
