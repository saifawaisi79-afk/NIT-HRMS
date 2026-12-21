"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Download,
  FileText,
  Mail,
  MapPin,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";
import {
  AttendanceCalculator,
  CourseAttendanceItem,
} from "@/components/charts/AttendanceCalculator";
import { formatShortDate } from "@/lib/tokens";

const STUDENT_COURSE_PROGRESS: Record<string, { attended: number; held: number }> = {
  CS501: { attended: 27, held: 32 },
  CS502: { attended: 25, held: 33 },
  CS503: { attended: 28, held: 30 },
  CS301: { attended: 31, held: 34 },
};

export default function SubjectDetailPage() {
  const params = useParams();
  const rawCode = Array.isArray(params?.code) ? params.code[0] : params?.code || "";
  const decodedCode = decodeURIComponent(rawCode).toUpperCase();

  const {
    subjects,
    facultyList,
    assignments,
    materials,
    activePortal,
    showToast,
  } = useDepartment();

  const course = useMemo(
    () => subjects.find((s) => s.code.toUpperCase() === decodedCode),
    [subjects, decodedCode]
  );

  const instructor = useMemo(() => {
    if (!course) return null;
    return (
      facultyList.find(
        (f) => f.id === course.facultyId || f.name === course.facultyName
      ) || null
    );
  }, [course, facultyList]);

  const relatedAssignments = useMemo(() => {
    if (!course) return [];
    const exact = assignments.filter(
      (a) => a.subjectCode.toUpperCase() === course.code.toUpperCase()
    );
    return exact.length > 0 ? exact : assignments.slice(0, 2);
  }, [course, assignments]);

  const relatedMaterials = useMemo(() => {
    if (!course) return [];
    const exact = materials.filter(
      (m) => m.subjectCode.toUpperCase() === course.code.toUpperCase()
    );
    return exact.length > 0 ? exact : materials.filter((m) => m.semester === course.semester).slice(0, 4);
  }, [course, materials]);

  if (!course) {
    return (
      <div className="space-y-6 font-sans">
        <PageHeader
          breadcrumbs={[
            { label: "Academics" },
            { label: "Curriculum & Courses", href: "/subjects" },
            { label: decodedCode || "Course" },
          ]}
          title="Course not found"
        />
        <EmptyState
          icon={BookOpen}
          title={`No course registered under ${decodedCode}`}
          description="Return to the curriculum catalog to pick an active B.Tech CSE subject."
          action={{
            label: "Browse Catalog",
            onClick: () => {
              window.location.href = "/subjects";
            },
          }}
        />
      </div>
    );
  }

  const attendanceStat = STUDENT_COURSE_PROGRESS[course.code.toUpperCase()] || {
    attended: 28,
    held: 32,
  };
  const calcCourse: CourseAttendanceItem = {
    code: course.code,
    name: course.name,
    faculty: course.facultyName,
    attended: attendanceStat.attended,
    classesHeld: attendanceStat.held,
    percentage: Number(((attendanceStat.attended / attendanceStat.held) * 100).toFixed(1)),
  };

  return (
    <StaggerGroup className="space-y-6 font-sans">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[
            { label: "Academics" },
            { label: "Curriculum & Courses", href: "/subjects" },
            { label: course.code },
          ]}
          title={course.name}
          subtitle={course.description}
          meta={
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-semibold text-brand-700">{course.code}</span>
              <span className="text-neutral-300">·</span>
              <span>Semester {course.semester}</span>
              <span className="text-neutral-300">·</span>
              <span>
                {course.credits} Credits ({course.type})
              </span>
            </div>
          }
          actions={
            <Link href="/subjects">
              <Button variant="secondary" size="sm" icon={ArrowLeft}>
                All Courses
              </Button>
            </Link>
          }
        />
      </StaggerItem>

      <StaggerItem>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Syllabus Breakdown & Materials */}
          <div className="lg:col-span-8 space-y-5">
            {/* Syllabus Modules */}
            <section className="bento-card bg-surface p-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-neutral-900">
                    Syllabus module progression
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    VTU prescribed unit schedule · {course.syllabusCompletion}% delivered
                  </p>
                </div>
                <Badge variant="brand">{course.syllabusCompletion}% Complete</Badge>
              </div>

              <div className="h-2 rounded-full bg-neutral-100 overflow-hidden">
                <div
                  className="h-full bg-brand-600 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${course.syllabusCompletion}%` }}
                />
              </div>

              <div className="divide-y divide-border-subtle border border-border-subtle rounded-[10px] overflow-hidden">
                {[
                  { mod: 1, title: "Foundations & Mathematical Principles", hours: "8h", done: true },
                  { mod: 2, title: "Core Architecture & Algorithmic Design", hours: "10h", done: true },
                  { mod: 3, title: "Protocols, Optimization & Concurrency", hours: "10h", done: course.syllabusCompletion >= 65 },
                  { mod: 4, title: "Distributed Systems & Fault Tolerance", hours: "8h", done: course.syllabusCompletion >= 85 },
                  { mod: 5, title: "Applied Research & Case Studies", hours: "6h", done: course.syllabusCompletion >= 95 },
                ].map((m) => (
                  <div
                    key={m.mod}
                    className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs hover:bg-row-hover"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 h-6 rounded-[6px] bg-surface-subtle border border-border-subtle flex items-center justify-center font-mono text-[11px] font-semibold text-neutral-700">
                        M{m.mod}
                      </span>
                      <div>
                        <p className="font-medium text-neutral-900">{m.title}</p>
                        <p className="text-[11px] text-neutral-500 tabular-nums">
                          {m.hours} contact hours
                        </p>
                      </div>
                    </div>
                    <StatusDot
                      variant={m.done ? "success" : "neutral"}
                      label={m.done ? "Delivered" : "Scheduled"}
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Study Handouts */}
            <section className="bento-card bg-surface overflow-hidden">
              <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-neutral-900">
                    Handouts &amp; lecture notes
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Curated slides and manuals for {course.code}
                  </p>
                </div>
                <Link href="/notes" className="text-xs font-medium text-brand-700 hover:underline">
                  Full Repository
                </Link>
              </div>
              <div className="divide-y divide-border-subtle">
                {relatedMaterials.map((mat) => (
                  <div
                    key={mat.id}
                    className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-row-hover"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText className="w-4 h-4 text-brand-700 shrink-0" strokeWidth={1.6} />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-neutral-900 truncate">{mat.title}</p>
                        <p className="text-[11px] text-neutral-500 tabular-nums">
                          Module {mat.module} · {mat.fileType} · {mat.fileSize} ·{" "}
                          {formatShortDate(mat.uploadDate)}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="xs"
                      icon={Download}
                      onClick={() =>
                        showToast("Download Started", `Fetching ${mat.title} (${mat.fileSize})`)
                      }
                    >
                      Download
                    </Button>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Rail: Instructor, Personal Attendance Check, Assignments */}
          <div className="lg:col-span-4 space-y-5">
            {/* Faculty Card */}
            <section className="bento-card bg-surface p-5 space-y-3.5">
              <span className="overline-label block">Course Instructor</span>
              <div className="flex items-center gap-3">
                <Avatar src={instructor?.avatar} name={course.facultyName} size="md" tone="brand" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-neutral-900 truncate">
                    {course.facultyName}
                  </p>
                  <p className="text-xs text-neutral-500 truncate">
                    {instructor?.designation || "Faculty, Dept. of CSE"}
                  </p>
                </div>
              </div>
              <div className="space-y-1.5 pt-2 border-t border-border-subtle text-xs text-neutral-600">
                <p className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                  <span>{instructor?.officeRoom || "Visvesvaraya Block, CSE Wing"}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-neutral-400" />
                  <span className="font-mono text-[11px] truncate">
                    {instructor?.email || "faculty@nitraichur.ac.in"}
                  </span>
                </p>
              </div>
            </section>

            {/* Student Course Attendance Simulator */}
            {activePortal === "Student" && (
              <section className="bento-card bg-surface p-5 space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-neutral-900">Your course attendance</h3>
                  <p className="text-[11px] text-neutral-500">
                    Simulate upcoming lectures against 75% cutoff
                  </p>
                </div>
                <AttendanceCalculator courses={[calcCourse]} linkSubjects={false} />
              </section>
            )}

            {/* Upcoming Assignments */}
            <section className="bento-card bg-surface overflow-hidden">
              <div className="px-5 py-3.5 border-b border-border-subtle flex items-center justify-between">
                <h3 className="text-sm font-semibold text-neutral-900">Coursework &amp; tasks</h3>
                <Link
                  href="/assignments"
                  className="text-xs font-medium text-brand-700 hover:underline"
                >
                  All tasks
                </Link>
              </div>
              <div className="divide-y divide-border-subtle">
                {relatedAssignments.map((a) => (
                  <div key={a.id} className="px-5 py-3 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono text-brand-700 font-semibold">{a.subjectCode}</span>
                      <StatusDot status={a.status} />
                    </div>
                    <p className="text-xs font-medium text-neutral-900">{a.title}</p>
                    <p className="text-[11px] text-neutral-500 flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3 h-3 text-neutral-400" />
                      Due {formatShortDate(a.dueDate)} · {a.maxMarks} marks
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </StaggerItem>
    </StaggerGroup>
  );
}
