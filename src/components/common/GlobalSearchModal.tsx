"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  Users,
  GraduationCap,
  BookOpen,
  BellRing,
  ArrowRight,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";

export default function GlobalSearchModal() {
  const router = useRouter();
  const { isSearchOpen, setIsSearchOpen, facultyList, studentList, subjects, notices, projects, placements } =
    useDepartment();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query.trim()) return null;
    const q = query.toLowerCase();

    const faculty = facultyList.filter(
      (f) => f.name.toLowerCase().includes(q) || f.designation.toLowerCase().includes(q) || f.specialization.toLowerCase().includes(q)
    ).slice(0, 3);

    const students = studentList.filter(
      (s) => s.name.toLowerCase().includes(q) || s.usn.toLowerCase().includes(q)
    ).slice(0, 3);

    const sub = subjects.filter(
      (s) => s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q)
    ).slice(0, 3);

    const not = notices.filter(
      (n) => n.title.toLowerCase().includes(q) || n.category.toLowerCase().includes(q)
    ).slice(0, 3);

    const proj = projects.filter(
      (p) => p.title.toLowerCase().includes(q) || p.techStack.toLowerCase().includes(q)
    ).slice(0, 2);

    const plc = placements.filter(
      (p) => p.companyName.toLowerCase().includes(q) || p.role.toLowerCase().includes(q)
    ).slice(0, 2);

    const totalMatches = faculty.length + students.length + sub.length + not.length + proj.length + plc.length;

    return { faculty, students, sub, not, proj, plc, totalMatches };
  }, [query, facultyList, studentList, subjects, notices, projects, placements]);

  if (!isSearchOpen) return null;

  const navigateTo = (url: string) => {
    setIsSearchOpen(false);
    setQuery("");
    router.push(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-neutral-900/40 backdrop-blur-[2px] animate-fade-in font-sans">
      <div
        className="fixed inset-0"
        onClick={() => setIsSearchOpen(false)}
      />
      <div className="relative w-full max-w-2xl bg-surface rounded-[12px] shadow-modal border border-neutral-200 overflow-hidden z-10">
        {/* Search Input */}
        <div className="flex items-center px-4 py-3 border-b border-neutral-200 bg-surface">
          <Search strokeWidth={1.5} className="w-5 h-5 text-brand-600 mr-3 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search faculty, students (USN), courses, circulars, capstone projects..."
            className="w-full text-xs text-neutral-900 placeholder:text-neutral-400 bg-transparent border-none outline-none font-normal"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="p-1 text-neutral-400 hover:text-neutral-700 rounded-[6px] mr-1"
            >
              <X strokeWidth={1.5} className="w-4 h-4" />
            </button>
          )}
          <kbd className="px-1.5 py-0.5 text-[10px] font-semibold text-neutral-400 bg-neutral-100 border border-neutral-200 rounded-[6px] font-mono">
            ESC
          </kbd>
        </div>

        {/* Results Body */}
        <div className="max-h-[60vh] overflow-y-auto p-3 divide-y divide-neutral-200/80">
          {!query.trim() ? (
            <div className="p-8 text-center">
              <div className="w-10 h-10 mx-auto rounded-[8px] bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-700 mb-3">
                <Search strokeWidth={1.5} className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-neutral-900">Institutional Quick Search</p>
              <p className="text-[11px] text-neutral-500 max-w-sm mx-auto mt-1">
                Search by faculty name (e.g. &quot;Priya&quot;), student USN (&quot;1NT23CS042&quot;), or course code (&quot;CS501&quot;).
              </p>
            </div>
          ) : filtered?.totalMatches === 0 ? (
            <div className="p-8 text-center text-neutral-400">
              <p className="text-xs font-medium text-neutral-700">No records found for &quot;{query}&quot;</p>
              <p className="text-[11px] mt-1">Verify spelling or try searching with course code / USN.</p>
            </div>
          ) : (
            <div className="space-y-4 py-2">
              {/* Faculty Group */}
              {filtered && filtered.faculty.length > 0 && (
                <div>
                  <p className="px-3 text-[11px] font-semibold text-neutral-500 uppercase tracking-[0.06em] mb-1.5 flex items-center gap-1.5">
                    <Users strokeWidth={1.5} className="w-3.5 h-3.5" /> Faculty Members
                  </p>
                  <div className="space-y-1">
                    {filtered.faculty.map((f) => (
                      <button
                        key={f.id}
                        onClick={() => navigateTo(`/faculty`)}
                        className="w-full flex items-center justify-between p-2.5 rounded-[8px] hover:bg-neutral-100/70 transition-colors text-left group"
                      >
                        <div className="flex items-center gap-3">
                          <img src={f.avatar} alt={f.name} className="w-8 h-8 rounded-[6px] object-cover ring-1 ring-neutral-200" />
                          <div>
                            <p className="text-xs font-semibold text-neutral-900 group-hover:text-brand-700">{f.name}</p>
                            <p className="text-[11px] text-neutral-500">{f.designation} • {f.specialization}</p>
                          </div>
                        </div>
                        <ArrowRight strokeWidth={1.5} className="w-4 h-4 text-neutral-400 group-hover:text-brand-700 group-hover:translate-x-0.5 transition" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Students Group */}
              {filtered && filtered.students.length > 0 && (
                <div className="pt-2">
                  <p className="px-3 text-[11px] font-semibold text-neutral-500 uppercase tracking-[0.06em] mb-1.5 flex items-center gap-1.5">
                    <GraduationCap strokeWidth={1.5} className="w-3.5 h-3.5" /> Students
                  </p>
                  <div className="space-y-1">
                    {filtered.students.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => navigateTo(`/students`)}
                        className="w-full flex items-center justify-between p-2.5 rounded-[8px] hover:bg-neutral-100/70 transition-colors text-left group"
                      >
                        <div className="flex items-center gap-3">
                          <img src={s.avatar} alt={s.name} className="w-8 h-8 rounded-[6px] object-cover ring-1 ring-neutral-200" />
                          <div>
                            <p className="text-xs font-semibold text-neutral-900 group-hover:text-brand-700">{s.name}</p>
                            <p className="text-[11px] text-neutral-500">
                              USN: <span className="font-mono text-neutral-800">{s.usn}</span> • Sem {s.semester} (Sec {s.section}) • CGPA: {s.cgpa}
                            </p>
                          </div>
                        </div>
                        <ArrowRight strokeWidth={1.5} className="w-4 h-4 text-neutral-400 group-hover:text-brand-700 group-hover:translate-x-0.5 transition" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Courses */}
              {filtered && filtered.sub.length > 0 && (
                <div className="pt-2">
                  <p className="px-3 text-[11px] font-semibold text-neutral-500 uppercase tracking-[0.06em] mb-1.5 flex items-center gap-1.5">
                    <BookOpen strokeWidth={1.5} className="w-3.5 h-3.5" /> Courses &amp; Subjects
                  </p>
                  <div className="space-y-1">
                    {filtered.sub.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => navigateTo(`/subjects`)}
                        className="w-full flex items-center justify-between p-2.5 rounded-[8px] hover:bg-neutral-100/70 transition-colors text-left group"
                      >
                        <div>
                          <p className="text-xs font-semibold text-neutral-900 group-hover:text-brand-700">
                            <span className="font-mono">{s.code}</span>: {s.name}
                          </p>
                          <p className="text-[11px] text-neutral-500">Semester {s.semester} • Faculty: {s.facultyName} • {s.credits} Credits</p>
                        </div>
                        <ArrowRight strokeWidth={1.5} className="w-4 h-4 text-neutral-400 group-hover:text-brand-700 group-hover:translate-x-0.5 transition" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Notices */}
              {filtered && filtered.not.length > 0 && (
                <div className="pt-2">
                  <p className="px-3 text-[11px] font-semibold text-neutral-500 uppercase tracking-[0.06em] mb-1.5 flex items-center gap-1.5">
                    <BellRing strokeWidth={1.5} className="w-3.5 h-3.5" /> Notices &amp; Circulars
                  </p>
                  <div className="space-y-1">
                    {filtered.not.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => navigateTo(`/notices`)}
                        className="w-full flex items-center justify-between p-2.5 rounded-[8px] hover:bg-neutral-100/70 transition-colors text-left group"
                      >
                        <div>
                          <p className="text-xs font-semibold text-neutral-900 group-hover:text-brand-700">{n.title}</p>
                          <p className="text-[11px] text-neutral-500">Category: {n.category} • Date: {n.publishedDate}</p>
                        </div>
                        <ArrowRight strokeWidth={1.5} className="w-4 h-4 text-neutral-400 group-hover:text-brand-700 group-hover:translate-x-0.5 transition" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-neutral-50 border-t border-neutral-200 flex items-center justify-between text-[11px] text-neutral-500">
          <span>Search index updated live</span>
          <span>Press ESC to close</span>
        </div>
      </div>
    </div>
  );
}
