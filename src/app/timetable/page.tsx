"use client";

import React, { useState } from "react";
import {
  CalendarDays,
  Clock,
  Plus,
  Trash2,
  AlertTriangle,
  Building,
  User,
  BookOpen,
  Filter,
  Printer,
  FileDown,
  CheckCircle,
  GraduationCap,
  Layers,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { TimetableEntry } from "@/lib/data/cse-demo-data";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Tabs } from "@/components/ui/Tabs";
import { Drawer } from "@/components/ui/Drawer";
import { FormField } from "@/components/ui/FormField";
import { TimetableGrid } from "@/components/charts/TimetableGrid";

export default function TimetablePage() {
  const {
    department,
    timetable,
    addTimetableSlot,
    deleteTimetableSlot,
    subjects,
    facultyList,
    activePortal,
    showToast,
  } = useDepartment();

  const [selectedSlot, setSelectedSlot] = useState<TimetableEntry | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<number>(5);
  const [selectedSection, setSelectedSection] = useState<string>("A");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [conflictError, setConflictError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    day: "Monday" as TimetableEntry["day"],
    period: 1,
    timeSlot: "09:00 AM - 09:50 AM",
    subjectCode: subjects[0]?.code || "",
    subjectName: subjects[0]?.name || "",
    facultyName: facultyList[0]?.name || "",
    room: "CS-201",
    semester: 5,
    section: "A" as "A" | "B" | "C",
    type: "Lecture" as "Lecture" | "Lab" | "Tutorial",
  });

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
  const periods = [
    { num: 1, time: "09:00 AM - 09:50 AM", label: "09.00AM-09.50AM" },
    { num: 2, time: "09:50 AM - 10:40 AM", label: "09.50AM-10.40AM" },
    { num: 3, time: "11:00 AM - 11:50 AM", label: "11.00AM-11.50AM" },
    { num: 4, time: "11:50 AM - 12:40 PM", label: "11.50AM-12.40PM" },
    { num: 5, time: "01:40 PM - 02:30 PM", label: "01.40PM-02.30PM" },
    { num: 6, time: "02:30 PM - 03:20 PM", label: "02.30PM-03.20PM" },
    { num: 7, time: "03:40 PM - 04:30 PM", label: "03.40PM-04.30PM" },
  ];

  // Filter slots for current semester & section
  const currentSlots = timetable.filter(
    (t) => t.semester === selectedSemester && t.section === selectedSection
  );

  const getSlot = (day: string, periodNum: number) => {
    return currentSlots.find((s) => s.day === day && s.period === periodNum);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setConflictError(null);

    const res = addTimetableSlot({
      ...formData,
      semester: selectedSemester,
      section: selectedSection as "A" | "B" | "C",
    });

    if (!res.success) {
      setConflictError(res.conflict || "Conflict detected in schedule.");
      showToast("Scheduling Conflict", res.conflict || "Conflict occurred", "error");
    } else {
      setIsAddModalOpen(false);
      setConflictError(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10 text-neutral-800 font-sans">
      <PageHeader
        breadcrumbs={[{ label: "Academics" }, { label: "Timetable Matrix", href: "/timetable" }]}
        title="Department Timetable Matrix"
        subtitle={`${department.name} · ${department.currentSemester}`}
        meta={<Badge variant="brand">Schedule Matrix</Badge>}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handlePrint} icon={Printer}>
              Print Matrix
            </Button>
            {activePortal !== "Student" && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAddModalOpen(true)}
                icon={Plus}
              >
                Add Class Slot
              </Button>
            )}
          </div>
        }
      />

      {true && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-surface rounded-[14px] shadow-card">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-medium text-neutral-600">Semester:</span>
                <select
                  value={selectedSemester}
                  onChange={(e) => setSelectedSemester(Number(e.target.value))}
                  className="h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[8px] text-xs outline-none focus:border-brand-600"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>Semester {s}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-medium text-neutral-600">Section:</span>
                <div className="inline-flex rounded-[8px] border border-border-subtle bg-surface-subtle p-0.5">
                  {["A", "B", "C"].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setSelectedSection(sec)}
                      className={`px-2.5 py-1 font-medium rounded-[6px] transition-colors ${selectedSection === sec
                        ? "bg-surface text-brand-700 shadow-card font-semibold"
                        : "text-neutral-600 hover:text-neutral-900"
                        }`}
                    >
                      {sec}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {activePortal !== "Student" && (
              <Button
                size="sm"
                variant="primary"
                onClick={() => setIsAddModalOpen(true)}
                icon={Plus}
              >
                Add Period Slot
              </Button>
            )}
          </div>

          <TimetableGrid
            slots={currentSlots.length > 0 ? currentSlots : timetable.slice(0, 14)}
            onSelectSlot={(slot) => setSelectedSlot(slot)}
          />
        </div>
      )}

      {/* Slot Detail Drawer */}
      <Drawer
        isOpen={Boolean(selectedSlot)}
        onClose={() => setSelectedSlot(null)}
        title={selectedSlot ? `${selectedSlot.subjectCode} — ${selectedSlot.subjectName}` : "Class Slot"}
        subtitle={selectedSlot ? `${selectedSlot.day} · ${selectedSlot.timeSlot}` : undefined}
        footer={
          selectedSlot &&
          activePortal !== "Student" && (
            <Button
              variant="danger"
              size="sm"
              icon={Trash2}
              onClick={() => {
                deleteTimetableSlot(selectedSlot.id);
                setSelectedSlot(null);
              }}
            >
              Remove Slot
            </Button>
          )
        }
      >
        {selectedSlot && (
          <div className="space-y-3 text-xs">
            <div className="p-4 rounded-[12px] bg-surface-subtle border border-border-subtle space-y-2.5">
              <div className="flex justify-between">
                <span className="overline-label">Instructor</span>
                <span className="font-medium text-neutral-900">{selectedSlot.facultyName}</span>
              </div>
              <div className="flex justify-between">
                <span className="overline-label">Room / Lab</span>
                <span className="font-mono text-neutral-900">{selectedSlot.room}</span>
              </div>
              <div className="flex justify-between">
                <span className="overline-label">Cohort</span>
                <span className="text-neutral-800">
                  Semester {selectedSlot.semester} · Section {selectedSlot.section}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="overline-label">Format</span>
                <Badge variant="brand">{selectedSlot.type}</Badge>
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* Modal: Add Class Slot */}
      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Add Class Slot"
          size="md"
        >
          <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
            {conflictError && (
              <div className="p-2.5 rounded-[6px] bg-danger-bg border border-danger-border text-danger text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-danger" />
                <span>{conflictError}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Day of Week</label>
                <select
                  value={formData.day}
                  onChange={(e) => setFormData({ ...formData, day: e.target.value as any })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[6px] text-xs bg-surface text-neutral-900 outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                >
                  {days.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Period (Time Slot)</label>
                <select
                  value={formData.period}
                  onChange={(e) => {
                    const pNum = Number(e.target.value);
                    const pObj = periods.find((p) => p.num === pNum);
                    setFormData({
                      ...formData,
                      period: pNum,
                      timeSlot: pObj?.time || formData.timeSlot,
                    });
                  }}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[6px] text-xs bg-surface text-neutral-900 outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                >
                  {periods.map((p) => (
                    <option key={p.num} value={p.num}>
                      Period {p.num} ({p.time})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Course Code &amp; Title</label>
                <select
                  value={formData.subjectCode}
                  onChange={(e) => {
                    const code = e.target.value;
                    const sub = subjects.find((s) => s.code === code);
                    setFormData({
                      ...formData,
                      subjectCode: code,
                      subjectName: sub?.name || "",
                      facultyName: sub?.facultyName || formData.facultyName,
                    });
                  }}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[6px] text-xs bg-surface text-neutral-900 outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.code}>
                      {s.code}: {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Assigned Faculty</label>
                <select
                  value={formData.facultyName}
                  onChange={(e) => setFormData({ ...formData, facultyName: e.target.value })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[6px] text-xs bg-surface text-neutral-900 outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                >
                  {facultyList.map((f) => (
                    <option key={f.id} value={f.name}>
                      {f.name} ({f.designation})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Room / Lab Facility</label>
                <input
                  type="text"
                  required
                  value={formData.room}
                  onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                  placeholder="e.g. CS-201 or Systems Lab"
                  className="w-full h-9 px-3 bg-surface text-neutral-900 border border-neutral-300 rounded-[6px] text-xs outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Instruction Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[6px] text-xs bg-surface text-neutral-900 outline-none focus:ring-2 focus:ring-brand-600 focus:border-brand-600"
                >
                  <option value="Lecture">Lecture</option>
                  <option value="Lab">Lab Session</option>
                  <option value="Tutorial">Tutorial</option>
                </select>
              </div>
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
                Save Class Slot
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
