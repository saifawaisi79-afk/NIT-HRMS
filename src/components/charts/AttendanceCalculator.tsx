"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { computeAttendanceProjection, TOKENS } from "@/lib/tokens";
import { StatusDot } from "@/components/ui/StatusDot";

export interface CourseAttendanceItem {
  code: string;
  name: string;
  faculty?: string;
  attended: number;
  classesHeld: number;
  percentage: number;
}

export interface AttendanceCalculatorProps {
  courses: CourseAttendanceItem[];
  interactive?: boolean;
  linkSubjects?: boolean;
  className?: string;
}

export const AttendanceCalculator: React.FC<AttendanceCalculatorProps> = ({
  courses,
  interactive = true,
  linkSubjects = true,
  className = "",
}) => {
  const prefersReduced = useReducedMotion();
  const [deltas, setDeltas] = useState<Record<string, { attended: number; missed: number }>>({});

  const cutoff = TOKENS.thresholds.attendance.cutoff;
  const healthy = TOKENS.thresholds.attendance.healthy;

  const adjustCourse = (code: string, type: "attend" | "miss" | "reset") => {
    setDeltas((prev) => {
      if (type === "reset") {
        const next = { ...prev };
        delete next[code];
        return next;
      }
      const cur = prev[code] || { attended: 0, missed: 0 };
      return {
        ...prev,
        [code]: {
          attended: type === "attend" ? cur.attended + 1 : cur.attended,
          missed: type === "miss" ? cur.missed + 1 : cur.missed,
        },
      };
    });
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {courses.map((course) => {
        const d = deltas[course.code] || { attended: 0, missed: 0 };
        const simAttended = course.attended + d.attended;
        const simHeld = course.classesHeld + d.attended + d.missed;
        const proj = computeAttendanceProjection(simAttended, simHeld, cutoff, 80);
        const isSimulated = d.attended > 0 || d.missed > 0;

        const variant =
          proj.percentage < cutoff ? "danger" : proj.percentage < healthy ? "warning" : "success";
        const barFill =
          proj.percentage < cutoff
            ? "bg-danger-solid"
            : proj.percentage < healthy
              ? "bg-warning-solid"
              : "bg-brand-600";
        const statusLabel =
          proj.percentage < cutoff
            ? "Shortage Risk"
            : proj.percentage < healthy
              ? "Watch Zone"
              : "On Track";

        return (
          <div
            key={course.code}
            className="rounded-[10px] bg-surface-subtle p-3.5 border border-border-subtle space-y-2.5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
              <div className="min-w-0 flex items-baseline gap-2 flex-wrap">
                {linkSubjects ? (
                  <Link
                    href={`/subjects/${course.code}`}
                    className="text-[13px] font-medium text-neutral-900 hover:text-brand-700 hover:underline transition-colors truncate"
                  >
                    {course.name}
                  </Link>
                ) : (
                  <span className="text-[13px] font-medium text-neutral-900 truncate">
                    {course.name}
                  </span>
                )}
                <span className="font-mono text-[11px] text-neutral-500">{course.code}</span>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <StatusDot label={statusLabel} variant={variant} />
                <span className="font-mono text-sm font-semibold text-neutral-900 tabular-nums">
                  {proj.percentage.toFixed(1)}%
                </span>
              </div>
            </div>

            {/* Segmented progress bar with 75% benchmark notch */}
            <div className="relative h-2 w-full rounded-full bg-surface-sunken overflow-visible">
              <div className="h-full w-full rounded-full overflow-hidden">
                {prefersReduced ? (
                  <div
                    className={`h-full rounded-full ${barFill}`}
                    style={{ width: `${Math.min(100, proj.percentage)}%` }}
                  />
                ) : (
                  <motion.div
                    className={`h-full rounded-full ${barFill}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, proj.percentage)}%` }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  />
                )}
              </div>
              <motion.span
                aria-label="75% AICTE threshold"
                title="75% AICTE Cutoff"
                initial={prefersReduced ? false : { opacity: 0, scaleY: 0.7 }}
                animate={
                  prefersReduced
                    ? { opacity: 1 }
                    : proj.percentage < cutoff
                      ? { opacity: 1, scaleY: [1, 1.45, 1] }
                      : { opacity: 1, scaleY: 1 }
                }
                transition={{ duration: 0.35, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="absolute -top-1 -bottom-1 w-[2px] bg-neutral-700 z-10 rounded-full"
                style={{ left: `${cutoff}%` }}
              />
            </div>

            {/* Math projection + optional what-if controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2 text-neutral-600 flex-wrap">
                <span className="font-mono tabular-nums font-medium text-neutral-800">
                  {simAttended}/{simHeld} held
                </span>
                <span aria-hidden="true">•</span>
                <span
                  className={
                    proj.percentage < cutoff
                      ? "text-danger font-medium"
                      : proj.canSkip === 0
                        ? "text-warning font-medium"
                        : "text-neutral-600"
                  }
                >
                  {proj.summary}
                </span>
              </div>

              {interactive && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => adjustCourse(course.code, "attend")}
                    className="h-6 px-2 rounded-[4px] bg-surface border border-neutral-200 hover:border-brand-500 text-neutral-700 hover:text-brand-700 inline-flex items-center gap-1 font-medium transition-all duration-150 active:scale-95"
                    title="Simulate attending next class"
                  >
                    <Plus className="w-2.5 h-2.5" />
                    <span>Attend</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustCourse(course.code, "miss")}
                    className="h-6 px-2 rounded-[4px] bg-surface border border-neutral-200 hover:border-danger text-neutral-700 hover:text-danger inline-flex items-center gap-1 font-medium transition-all duration-150 active:scale-95"
                    title="Simulate missing next class"
                  >
                    <Minus className="w-2.5 h-2.5" />
                    <span>Miss</span>
                  </button>
                  {isSimulated && (
                    <button
                      type="button"
                      onClick={() => adjustCourse(course.code, "reset")}
                      className="h-6 w-6 rounded-[4px] bg-surface border border-neutral-200 hover:text-neutral-900 text-neutral-500 inline-flex items-center justify-center transition-all duration-150 active:scale-95 animate-fade-in"
                      aria-label={`Reset ${course.code} simulation`}
                      title="Reset simulation"
                    >
                      <RotateCcw className="w-2.5 h-2.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
