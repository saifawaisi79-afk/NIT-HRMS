"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { Drawer } from "@/components/ui/Drawer";
import { FormField } from "@/components/ui/FormField";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";

export default function MentoringPage() {
  const { mentoring, addMentoringNote } = useDepartment();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMentee, setSelectedMentee] = useState<(typeof mentoring)[number] | null>(null);
  const [noteText, setNoteText] = useState("");

  type MenteeRow = (typeof mentoring)[number];

  const filteredMentees = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return mentoring.filter(
      (m) =>
        !q || m.studentName.toLowerCase().includes(q) || m.usn.toLowerCase().includes(q)
    );
  }, [mentoring, searchTerm]);

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentee || !noteText.trim()) return;
    addMentoringNote(selectedMentee.id, noteText);
    setSelectedMentee(null);
    setNoteText("");
  };

  const columns: DataTableColumn<MenteeRow>[] = [
    {
      key: "studentName",
      header: "Student Mentee",
      sortable: true,
      sortValue: (m) => m.studentName,
      cell: (m) => <span className="font-medium text-neutral-900">{m.studentName}</span>,
    },
    {
      key: "usn",
      header: "USN",
      sortable: true,
      sortValue: (m) => m.usn,
      cell: (m) => <span className="font-mono text-neutral-600">{m.usn}</span>,
    },
    {
      key: "semester",
      header: "Sem / Sec",
      cell: (m) => (
        <span className="text-neutral-600 whitespace-nowrap">
          Sem {m.semester} ({m.section})
        </span>
      ),
    },
    {
      key: "attendance",
      header: "Attendance",
      align: "right",
      sortable: true,
      sortValue: (m) => m.attendance,
      cell: (m) => (
        <StatusDot
          variant={m.attendance < 75 ? "danger" : "success"}
          label={`${m.attendance}%`}
        />
      ),
    },
    {
      key: "cgpa",
      header: "CGPA",
      align: "right",
      sortable: true,
      sortValue: (m) => m.cgpa,
      cell: (m) => (
        <span className="font-mono font-medium text-neutral-900 tabular-nums">{m.cgpa}</span>
      ),
    },
    {
      key: "backlogs",
      header: "Backlogs",
      align: "right",
      sortable: true,
      sortValue: (m) => m.backlogs,
      cell: (m) => (
        <span className="font-mono font-medium text-neutral-700 tabular-nums">{m.backlogs}</span>
      ),
    },
    {
      key: "riskLevel",
      header: "Risk Level",
      cell: (m) => (
        <StatusDot
          variant={
            m.riskLevel === "High"
              ? "danger"
              : m.riskLevel === "Moderate"
                ? "warning"
                : "success"
          }
          label={`${m.riskLevel} Risk`}
        />
      ),
    },
    {
      key: "notes",
      header: "Counseling Notes",
      cell: (m) => (
        <span className="text-neutral-600 line-clamp-1 max-w-xs" title={m.notes}>
          {m.notes}
        </span>
      ),
    },
    {
      key: "action",
      header: "Action",
      align: "right",
      cell: (m) => (
        <Button
          variant="secondary"
          size="xs"
          onClick={() => {
            setSelectedMentee(m);
            setNoteText(m.notes);
          }}
        >
          Log Session
        </Button>
      ),
    },
  ];

  return (
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Operations" }, { label: "Student Mentoring & Counseling" }]}
          title="Student Mentoring & Counseling"
          subtitle="Assigned mentees, academic risk monitoring (<75% attendance or backlogs), and counseling intervention notes."
          meta={<Badge variant="brand">Mentorship Program · {filteredMentees.length} Assigned</Badge>}
        />
      </StaggerItem>

      <StaggerItem className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search mentee name or USN..."
              className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-neutral-900 placeholder:text-neutral-400 border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
            />
          </div>
          <span className="text-xs font-medium text-neutral-500 tabular-nums">
            {filteredMentees.length} Mentees Assigned
          </span>
        </div>

        <DataTable
          data={filteredMentees}
          columns={columns}
          keyExtractor={(m) => m.id}
        />
      </StaggerItem>

      {/* Log Counseling Session Drawer */}
      <Drawer
        isOpen={Boolean(selectedMentee)}
        onClose={() => setSelectedMentee(null)}
        title={
          selectedMentee ? `Counseling Session: ${selectedMentee.studentName}` : "Log Session"
        }
        subtitle={
          selectedMentee
            ? `${selectedMentee.usn} · Sem ${selectedMentee.semester} (Sec ${selectedMentee.section})`
            : undefined
        }
      >
        {selectedMentee && (
          <form onSubmit={handleSaveNote} className="space-y-4 text-xs text-neutral-800">
            <div className="p-3.5 rounded-[10px] bg-surface-subtle border border-border-subtle flex items-center justify-between">
              <span className="font-mono font-semibold text-neutral-900">
                {selectedMentee.usn}
              </span>
              <StatusDot
                variant={selectedMentee.attendance < 75 ? "danger" : "success"}
                label={`Attendance ${selectedMentee.attendance}%`}
              />
            </div>

            <FormField label="Session Counseling Notes & Action Plan" required>
              <textarea
                required
                rows={5}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Record mentoring discussion, academic remedy advice, and follow-up targets..."
                className="w-full p-2.5 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
              />
            </FormField>

            <div className="pt-3 flex items-center justify-end gap-2 border-t border-border-subtle">
              <Button
                variant="secondary"
                size="sm"
                type="button"
                onClick={() => setSelectedMentee(null)}
              >
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit">
                Save Mentoring Log
              </Button>
            </div>
          </form>
        )}
      </Drawer>
    </StaggerGroup>
  );
}
