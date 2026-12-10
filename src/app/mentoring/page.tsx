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
    <div className="space-y-5 animate-fade-in text-slate-800">
      <Breadcrumbs items={[{ label: "Operations" }, { label: "Student Mentoring & Counseling", href: "/mentoring" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Student Mentoring &amp; Counseling
            </h1>
            <Badge variant="brand">Mentorship Program</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Assigned student mentees, academic risk monitoring (&lt;75% attendance, backlogs), and intervention logs
          </p>
        </div>
      </div>

      {/* Main Mentee Table Container */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search mentee name or USN..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md outline-none focus:border-slate-500"
            />
          </div>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {filteredMentees.length} Mentees Assigned
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px] font-semibold">
                <th className="py-2.5 px-3">Student Mentee</th>
                <th className="py-2.5 px-3">USN</th>
                <th className="py-2.5 px-3">Sem / Sec</th>
                <th className="py-2.5 px-3 text-right">Attendance</th>
                <th className="py-2.5 px-3 text-right">CGPA</th>
                <th className="py-2.5 px-3 text-center">Backlogs</th>
                <th className="py-2.5 px-3">Risk Level</th>
                <th className="py-2.5 px-3">Counseling Notes</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMentees.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{m.studentName}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-700">{m.usn}</td>
                  <td className="py-2.5 px-3 text-slate-600">Sem {m.semester} ({m.section})</td>
                  <td className="py-2.5 px-3 text-right tabular-nums">
                    <Badge variant={m.attendance < 75 ? "danger" : "success"} dot>
                      {m.attendance}%
                    </Badge>
                  </td>
                  <td className="py-2.5 px-3 text-right font-medium text-slate-900 tabular-nums">{m.cgpa}</td>
                  <td className="py-2.5 px-3 text-center font-medium text-slate-700 tabular-nums">{m.backlogs}</td>
                  <td className="py-2.5 px-3">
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
                  <td className="py-2.5 px-3 text-slate-600 max-w-xs truncate" title={m.notes}>
                    {m.notes}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      onClick={() => {
                        setSelectedMentee(m);
                        setNoteText(m.notes);
                      }}
                      className="px-2.5 py-1 rounded bg-brand-600 hover:bg-brand-700 text-white text-[11px] font-medium transition"
                    >
                      Log Session
                    </button>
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
          <form onSubmit={handleSaveNote} className="space-y-3.5 text-xs text-slate-800">
            <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
              <span className="font-mono font-semibold text-slate-800">{selectedMentee.usn}</span>
              <span className="text-slate-400 mx-1.5">•</span>
              <span className="text-slate-600">Sem {selectedMentee.semester} (Sec {selectedMentee.section})</span>
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1">
                Session Counseling Notes &amp; Action Plan
              </label>
              <textarea
                required
                rows={4}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Record mentoring discussion, academic remedy advice, and follow-up targets..."
                className="w-full p-2.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
              />
            </div>

            <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-200">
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
