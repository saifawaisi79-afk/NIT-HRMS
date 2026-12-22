"use client";

import React from "react";
import { Printer, ShieldCheck } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { CourseAttendanceItem } from "@/components/charts/AttendanceCalculator";
import { formatReadableDate } from "@/lib/tokens";

export interface StudentCardData {
  name: string;
  usn: string;
  program: string;
  semester: string;
  section: string;
  academicYear: string;
  avatar?: string;
}

export const StudentIdCardModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  student: StudentCardData;
}> = ({ isOpen, onClose, student }) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Official Student Identity Card"
      description="Print-quality digital institutional ID card (Navodaya Institute of Technology)"
      size="lg"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Printer className="w-3.5 h-3.5" />}
            onClick={() => window.print()}
          >
            Print Identity Card
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="mx-auto max-w-md rounded-[14px] overflow-hidden border border-neutral-300 bg-white text-neutral-900 shadow-elevated print:shadow-none">
          {/* Header band */}
          <div className="bg-[#0B211F] text-white px-5 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-[6px] bg-white/15 border border-white/20 flex items-center justify-center font-serif font-semibold text-sm">
                NIT
              </div>
              <div>
                <p className="text-xs font-semibold tracking-wide uppercase">
                  Navodaya Institute of Technology
                </p>
                <p className="text-[10px] text-[#C8D6D2]">
                  Approved by AICTE • Affiliated to VTU Belagavi
                </p>
              </div>
            </div>
            <ShieldCheck className="w-4 h-4 text-[#C8D6D2]" />
          </div>

          {/* Identity Body */}
          <div className="p-5 flex gap-4 items-start bg-[#FDFCF9]">
            {student.avatar ? (
              <img
                src={student.avatar}
                alt={student.name}
                className="w-20 h-24 rounded-[8px] object-cover border border-neutral-300 shrink-0"
              />
            ) : (
              <div className="w-20 h-24 rounded-[8px] border border-neutral-300 bg-[#EAF4F2] text-[#0B4F4A] flex items-center justify-center font-serif text-2xl font-semibold shrink-0">
                {student.name.slice(0, 2).toUpperCase() || "ID"}
              </div>
            )}
            <div className="min-w-0 flex-1 space-y-1.5">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-neutral-500 font-medium">
                  Student Identity
                </p>
                <h3 className="text-lg font-serif font-semibold text-neutral-900 leading-tight">
                  {student.name}
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] pt-1">
                <div>
                  <span className="text-neutral-500 block">USN</span>
                  <span className="font-mono font-semibold text-neutral-900">{student.usn}</span>
                </div>
                <div>
                  <span className="text-neutral-500 block">Validity</span>
                  <span className="font-mono font-medium">{student.academicYear}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-neutral-500 block">Department &amp; Batch</span>
                  <span className="font-medium text-neutral-800">
                    B.Tech CSE • {student.semester} ({student.section})
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer barcode & signature */}
          <div className="px-5 py-3 bg-[#F5F3EE] border-t border-neutral-200 flex items-center justify-between text-[10px] text-neutral-600">
            <div className="flex items-center gap-1 font-mono tracking-widest">
              <span className="inline-block w-1 h-4 bg-neutral-900" />
              <span className="inline-block w-0.5 h-4 bg-neutral-700" />
              <span className="inline-block w-1.5 h-4 bg-neutral-900" />
              <span className="inline-block w-0.5 h-4 bg-neutral-800" />
              <span className="inline-block w-1 h-4 bg-neutral-900" />
              <span className="ml-1.5">{student.usn}</span>
            </div>
            <span className="font-medium uppercase tracking-wider text-neutral-700">
              Principal • Raichur
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export const AttendanceSheetModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  student: StudentCardData;
  courses: CourseAttendanceItem[];
  overallPct: number;
}> = ({ isOpen, onClose, student, courses, overallPct }) => {
  const totalAttended = courses.reduce((s, c) => s + c.attended, 0);
  const totalHeld = courses.reduce((s, c) => s + c.classesHeld, 0);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Consolidated Attendance Certificate"
      description="Official verifiable attendance statement formatted for print and exam cell clearance"
      size="2xl"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Printer className="w-3.5 h-3.5" />}
            onClick={() => window.print()}
          >
            Print Attendance Sheet
          </Button>
        </>
      }
    >
      <div className="rounded-[10px] border border-neutral-300 bg-white text-neutral-900 p-6 space-y-5 print:border-none print:p-0">
        <div className="text-center border-b-2 border-neutral-900 pb-3">
          <p className="text-[11px] uppercase tracking-widest text-neutral-500 font-semibold">
            Navodaya Institute of Technology, Raichur
          </p>
          <h3 className="text-lg font-serif font-semibold mt-0.5">
            Department of Computer Science &amp; Engineering — Attendance Transcript
          </h3>
          <p className="text-xs text-neutral-600 mt-0.5">
            Generated on {formatReadableDate(new Date())} • Academic Session {student.academicYear}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[#FAF8F4] p-3 rounded-[8px] border border-neutral-200">
          <div>
            <span className="text-neutral-500 block">Student Name</span>
            <span className="font-semibold text-neutral-900">{student.name}</span>
          </div>
          <div>
            <span className="text-neutral-500 block">USN</span>
            <span className="font-mono font-semibold text-neutral-900">{student.usn}</span>
          </div>
          <div>
            <span className="text-neutral-500 block">Semester</span>
            <span className="font-medium text-neutral-900">
              {student.semester} ({student.section})
            </span>
          </div>
          <div>
            <span className="text-neutral-500 block">Aggregate Rate</span>
            <span className="font-mono font-semibold text-neutral-900 tabular-nums">
              {overallPct.toFixed(1)}% ({totalAttended}/{totalHeld})
            </span>
          </div>
        </div>

        <table className="w-full text-xs border-collapse text-left">
          <thead>
            <tr className="border-y border-neutral-300 bg-[#F5F3EE] text-[11px] uppercase tracking-wider text-neutral-600">
              <th className="py-2 px-3">Code</th>
              <th className="py-2 px-3">Subject Title</th>
              <th className="py-2 px-3 text-right">Attended</th>
              <th className="py-2 px-3 text-right">Held</th>
              <th className="py-2 px-3 text-right">Percent</th>
              <th className="py-2 px-3 text-right">Eligibility (≥75%)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {courses.map((c) => (
              <tr key={c.code}>
                <td className="py-2 px-3 font-mono font-medium">{c.code}</td>
                <td className="py-2 px-3 font-medium">{c.name}</td>
                <td className="py-2 px-3 text-right font-mono tabular-nums">{c.attended}</td>
                <td className="py-2 px-3 text-right font-mono tabular-nums">{c.classesHeld}</td>
                <td className="py-2 px-3 text-right font-mono font-semibold tabular-nums">
                  {c.percentage.toFixed(1)}%
                </td>
                <td className="py-2 px-3 text-right font-medium">
                  {c.percentage >= 75 ? "Eligible" : "Shortage"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="pt-4 border-t border-neutral-200 flex items-end justify-between text-[11px] text-neutral-600">
          <span>Verified electronically via CSE Nexus Attendance Register</span>
          <div className="text-right">
            <p className="font-semibold text-neutral-900">Head of Department</p>
            <p>Institutional Academic Authority</p>
          </div>
        </div>
      </div>
    </Modal>
  );
};
