"use client";

import React, { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MOTION_EASINGS } from "@/lib/motion";

export type AttendanceDayStatus = "full" | "partial" | "absent" | "duty" | "holiday";

export interface HeatmapDay {
  date: string;
  label: string;
  attended: number;
  total: number;
  status: AttendanceDayStatus;
}

const WEEK_COUNT = 16;
const DAYS_PER_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function generateDeterministicSemesterHeatmap(): HeatmapDay[] {
  const days: HeatmapDay[] = [];
  const start = new Date("2026-07-20"); // Odd Sem start (Monday)
  for (let w = 0; w < WEEK_COUNT; w++) {
    for (let d = 0; d < 6; d++) {
      const curr = new Date(start);
      curr.setDate(start.getDate() + w * 7 + d);
      const iso = curr.toISOString().slice(0, 10);
      const label = curr.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      const seed = (w * 7 + d * 3 + 5) % 19;
      let status: AttendanceDayStatus = "full";
      let attended = 4;
      const total = 4;

      if ((w === 3 && d === 4) || (w === 11 && d === 2)) {
        status = "holiday";
        attended = 0;
      } else if (seed === 4 || seed === 15) {
        status = "absent";
        attended = 1;
      } else if (seed === 7 || seed === 12) {
        status = "partial";
        attended = 3;
      } else if (seed === 9) {
        status = "duty";
        attended = 4;
      }

      days.push({ date: iso, label, attended, total, status });
    }
  }
  return days;
}

const cellColor: Record<AttendanceDayStatus, string> = {
  full: "bg-brand-600",
  partial: "bg-warning-solid",
  absent: "bg-danger-solid",
  duty: "bg-info-solid",
  holiday: "bg-surface-sunken",
};

const statusText: Record<AttendanceDayStatus, string> = {
  full: "All classes attended",
  partial: "1+ lecture missed",
  absent: "Full day absent",
  duty: "On-Duty / Medical sanction",
  holiday: "Academic holiday",
};

export const AttendanceHeatmap: React.FC<{ className?: string }> = ({ className = "" }) => {
  const prefersReduced = useReducedMotion();
  const cells = useMemo(() => generateDeterministicSemesterHeatmap(), []);
  const [hovered, setHovered] = useState<HeatmapDay | null>(null);

  const weeks: HeatmapDay[][] = useMemo(() => {
    const grouped: HeatmapDay[][] = [];
    for (let w = 0; w < WEEK_COUNT; w++) {
      grouped.push(cells.slice(w * 6, w * 6 + 6));
    }
    return grouped;
  }, [cells]);

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-neutral-900">16-Week Semester Attendance Log</h3>
          <p className="text-xs text-neutral-500">
            {hovered
              ? `${hovered.label} — ${statusText[hovered.status]} (${hovered.status === "holiday" ? "No sessions" : `${hovered.attended}/${hovered.total} periods`})`
              : "Hover or focus a day cell to inspect session breakdown"}
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-neutral-500 flex-wrap">
          {(["full", "partial", "absent", "duty", "holiday"] as AttendanceDayStatus[]).map((k) => (
            <span key={k} className="inline-flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-[3px] ${cellColor[k]}`} />
              <span className="capitalize">{k === "full" ? "Full" : k === "duty" ? "OD" : k}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex items-start gap-2 min-w-full">
          <div className="grid grid-rows-6 gap-1.5 pt-5 pr-1 text-[10px] font-mono text-neutral-400 shrink-0">
            {DAYS_PER_WEEK.map((day) => (
              <span key={day} className="h-4 flex items-center leading-none">
                {day}
              </span>
            ))}
          </div>

          <div className="flex gap-1.5 flex-1">
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-1.5">
                <span className="text-[10px] font-mono text-neutral-400 h-4 flex items-center justify-center">
                  W{wIdx + 1}
                </span>
                {week.map((day, dIdx) => (
                  <motion.button
                    key={day.date}
                    type="button"
                    initial={prefersReduced ? false : { opacity: 0, scale: 0.78 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : {
                            duration: 0.2,
                            delay: Math.min(0.24, (wIdx + dIdx) * 0.012),
                            ease: MOTION_EASINGS.easeOut,
                          }
                    }
                    onMouseEnter={() => setHovered(day)}
                    onFocus={() => setHovered(day)}
                    aria-label={`${day.label}: ${statusText[day.status]}`}
                    className={`w-4 h-4 rounded-[4px] ${cellColor[day.status]} transition-transform duration-150 hover:scale-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
