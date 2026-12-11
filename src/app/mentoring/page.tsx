"use client";

import React, { useState } from "react";
import {
  UserCheck,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  MessageSquare,
  Search,
  Plus,
  X,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

export default function MentoringPage() {
  const { mentoring, addMentoringNote, showToast } = useDepartment();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMentee, setSelectedMentee] = useState<typeof mentoring[0] | null>(null);
  const [noteText, setNoteText] = useState("");

  const filteredMentees = mentoring.filter(
    (m) =>
      m.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.usn.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentee || !noteText.trim()) return;
    addMentoringNote(selectedMentee.id, noteText);
    setSelectedMentee(null);
    setNoteText("");
  };

  return (
    <div className="space-y-5 animate-fade-in text-neutral-800">
      <Breadcrumbs items={[{ label: "Operations" }, { label: "Student Mentoring & Counseling", href: "/mentoring" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="page-title">
              Student Mentoring &amp; Counseling
            </h1>
            <Badge variant="brand">Mentorship Program</Badge>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            Assigned student mentees, academic risk monitoring (&lt;75% attendance, backlogs), and intervention logs
          </p>
        </div>
      </div>

      {/* Main Mentee Table Container */}
      <div className="bg-surface rounded-[10px] border border-neutral-200 overflow-hidden">
        <div className="p-4 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search mentee name or USN..."
              className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-neutral-900 placeholder:text-neutral-400 border border-neutral-300 rounded-[6px] outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
            />
          </div>
          <span className="text-xs font-medium text-neutral-500 tabular-nums">
            {filteredMentees.length} Mentees Assigned
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="sticky top-0 z-10 bg-surface-subtle border-b border-neutral-200 text-neutral-500 uppercase tracking-[0.06em] text-[11px] font-semibold">
              <tr>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Student Mentee</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">USN</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Sem / Sec</th>
                <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Attendance</th>
                <th className="py-2.5 px-3.5 text-right whitespace-nowrap">CGPA</th>
                <th className="py-2.5 px-3.5 text-center whitespace-nowrap">Backlogs</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Risk Level</th>
                <th className="py-2.5 px-3.5 whitespace-nowrap">Counseling Notes</th>
                <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filteredMentees.map((m) => (
                <tr key={m.id} className="h-11 hover:bg-row-hover transition-colors">
                  <td className="py-2.5 px-3.5 font-medium text-neutral-900 whitespace-nowrap">{m.studentName}</td>
                  <td className="py-2.5 px-3.5 font-mono text-neutral-600 whitespace-nowrap">{m.usn}</td>
                  <td className="py-2.5 px-3.5 text-neutral-600 whitespace-nowrap">Sem {m.semester} ({m.section})</td>
                  <td className="py-2.5 px-3.5 text-right tabular-nums whitespace-nowrap">
                    <Badge variant={m.attendance < 75 ? "danger" : "success"} dot>
                      {m.attendance}%
                    </Badge>
                  </td>
                  <td className="py-2.5 px-3.5 text-right font-mono font-medium text-neutral-900 tabular-nums">{m.cgpa}</td>
                  <td className="py-2.5 px-3.5 text-center font-mono font-medium text-neutral-700 tabular-nums">{m.backlogs}</td>
                  <td className="py-2.5 px-3.5 whitespace-nowrap">
                    <Badge
                      variant={
                        m.riskLevel === "High"
                          ? "danger"
                          : m.riskLevel === "Moderate"
                          ? "warning"
                          : "success"
                      }
                    >
                      {m.riskLevel} Risk
                    </Badge>
                  </td>
                  <td className="py-2.5 px-3.5 text-neutral-600 min-w-[200px] max-w-xs truncate" title={m.notes}>
                    {m.notes}
                  </td>
                  <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                    <Button
                      variant="primary"
                      size="xs"
                      onClick={() => {
                        setSelectedMentee(m);
                        setNoteText(m.notes);
                      }}
                    >
                      Log Session
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Counseling Session Modal */}
      {selectedMentee && (
        <Modal
          isOpen={!!selectedMentee}
          onClose={() => setSelectedMentee(null)}
          title={`Log Counseling Session: ${selectedMentee.studentName}`}
          size="md"
        >
          <form onSubmit={handleSaveNote} className="space-y-3.5 text-xs text-neutral-800">
            <div className="p-2.5 rounded-[6px] bg-surface-subtle border border-neutral-200">
              <span className="font-mono font-semibold text-neutral-900">{selectedMentee.usn}</span>
              <span className="text-neutral-400 mx-1.5">•</span>
              <span className="text-neutral-600">Sem {selectedMentee.semester} (Sec {selectedMentee.section})</span>
            </div>

            <div>
              <label className="block text-neutral-700 font-medium mb-1">
                Session Counseling Notes &amp; Action Plan
              </label>
              <textarea
                required
                rows={4}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Record mentoring discussion, academic remedy advice, and follow-up targets..."
                className="w-full p-2.5 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
              />
            </div>

            <div className="pt-3 flex items-center justify-end gap-2 border-t border-neutral-200">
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
        </Modal>
      )}
    </div>
  );
}
