"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { TimetableEntry } from "@/lib/data/cse-demo-data";
import { MOTION_TRANSITIONS } from "@/lib/motion";

export interface TimetableGridProps {
  slots: TimetableEntry[];
  onSelectSlot?: (slot: TimetableEntry) => void;
  className?: string;
}

const DAYS: TimetableEntry["day"][] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const SUBJECT_ACCENTS = [
  "bg-brand-50/85 border-l-brand-600 text-neutral-900",
  "bg-info-bg/80 border-l-info-solid text-neutral-900",
  "bg-accent-100/75 border-l-accent-600 text-neutral-900",
  "bg-success-bg/75 border-l-success-solid text-neutral-900",
  "bg-warning-bg/75 border-l-warning-solid text-neutral-900",
];

function getSubjectTone(code: string): string {
  let sum = 0;
  for (let i = 0; i < code.length; i++) sum += code.charCodeAt(i);
  return SUBJECT_ACCENTS[sum % SUBJECT_ACCENTS.length];
}

export const TimetableGrid: React.FC<TimetableGridProps> = ({
  slots,
  onSelectSlot,
  className = "",
}) => {
  const prefersReduced = useReducedMotion();
  const todayIdx = new Date().getDay(); // 0=Sun..6=Sat
  const defaultDay = DAYS[Math.max(0, Math.min(5, todayIdx === 0 ? 0 : todayIdx - 1))];

  const [viewMode, setViewMode] = useState<"week" | "day">("week");
  const [selectedDay, setSelectedDay] = useState<TimetableEntry["day"]>(defaultDay);

  const periods = useMemo(() => {
    const uniqueTimes = Array.from(new Set(slots.map((s) => s.timeSlot.replace(" - ", " – "))));
    return uniqueTimes.length > 0
      ? uniqueTimes
      : [
          "09:00 AM – 10:00 AM",
          "10:00 AM – 11:00 AM",
          "11:15 AM – 12:15 PM",
          "02:00 PM – 04:00 PM",
        ];
  }, [slots]);

  const currentHour = new Date().getHours();
  const activeTimeBand =
    currentHour >= 9 && currentHour < 10
      ? 0
      : currentHour >= 10 && currentHour < 11
        ? 1
        : currentHour >= 11 && currentHour < 13
          ? 2
          : currentHour >= 14 && currentHour < 16
            ? 3
            : 2; // sensible daytime default when browsing outside lecture hours

  const daySlots = useMemo(
    () => slots.filter((s) => s.day === selectedDay),
    [slots, selectedDay]
  );

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Mode Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 sm:pb-0">
          {DAYS.map((day) => {
            const isToday = day === defaultDay;
            const active = viewMode === "day" && selectedDay === day;
            return (
              <button
                key={day}
                type="button"
                onClick={() => {
                  setSelectedDay(day);
                  setViewMode("day");
                }}
                className={`px-3 py-1.5 rounded-[6px] text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "bg-brand-cta text-white"
                    : isToday
                      ? "bg-brand-50 text-brand-700 border border-brand-200"
                      : "bg-surface border border-neutral-200 text-neutral-600 hover:text-neutral-900"
                }`}
              >
                {day.slice(0, 3)}
                {isToday && <span className="ml-1 text-[10px] opacity-80">(Today)</span>}
              </button>
            );
          })}
        </div>

        <div className="inline-flex rounded-[6px] bg-surface-sunken p-0.5 text-xs self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode("week")}
            className={`px-3 py-1 rounded-[5px] font-medium transition-colors ${
              viewMode === "week"
                ? "bg-surface text-neutral-900 shadow-card font-semibold"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            Week Grid
          </button>
          <button
            type="button"
            onClick={() => setViewMode("day")}
            className={`px-3 py-1 rounded-[5px] font-medium transition-colors ${
              viewMode === "day"
                ? "bg-surface text-neutral-900 shadow-card font-semibold"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            Day Focus
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {viewMode === "day" ? (
          <motion.div
            key={`day-${selectedDay}`}
            initial={prefersReduced ? false : { opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, x: -10 }}
            transition={MOTION_TRANSITIONS.enter}
            className="space-y-2.5 rounded-[14px] bg-surface p-4 shadow-card"
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-border-subtle">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-brand-700" strokeWidth={1.6} />
                <h3 className="text-sm font-semibold text-neutral-900">{selectedDay} Schedule</h3>
              </div>
              <span className="text-xs font-mono text-neutral-500 tabular-nums">
                {daySlots.length} sessions
              </span>
            </div>

            {daySlots.length === 0 ? (
              <p className="text-xs text-neutral-500 py-8 text-center">
                No scheduled lectures or labs for {selectedDay}.
              </p>
            ) : (
              <div className="space-y-2">
                {daySlots.map((slot, idx) => {
                  const tone = getSubjectTone(slot.subjectCode);
                  const isNowRow = selectedDay === defaultDay && idx === activeTimeBand;
                  return (
                    <div
                      key={slot.id}
                      onClick={onSelectSlot ? () => onSelectSlot(slot) : undefined}
                      className={`relative rounded-[10px] border-l-[3px] p-3.5 transition-all duration-150 ${tone} ${
                        onSelectSlot
                          ? "cursor-pointer hover:shadow-card hover:-translate-y-0.5 active:scale-[0.99]"
                          : ""
                      }`}
                    >
                      {isNowRow && (
                        <div className="flex items-center gap-2 mb-2 text-[10px] font-mono uppercase tracking-wider text-brand-700">
                          <span className="w-2 h-2 rounded-full bg-brand-600 animate-pulse [animation-duration:2s] motion-reduce:animate-none" />
                          <span>Current time window</span>
                        </div>
                      )}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Link
                              href={`/subjects/${slot.subjectCode}`}
                              className="text-sm font-semibold hover:underline"
                            >
                              {slot.subjectName}
                            </Link>
                            <span className="font-mono text-[11px] text-neutral-500">{slot.subjectCode}</span>
                          </div>
                          <p className="text-xs text-neutral-600 mt-0.5">
                            {slot.facultyName} • {slot.type}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 text-xs font-mono text-neutral-700 tabular-nums shrink-0">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-neutral-400" />
                            {slot.timeSlot.replace(" - ", " – ")}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                            {slot.room}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="week-grid"
            initial={prefersReduced ? false : { opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, x: 10 }}
            transition={MOTION_TRANSITIONS.enter}
            className="rounded-[14px] bg-surface shadow-card overflow-x-auto"
          >
            <table className="w-full min-w-[780px] text-xs border-collapse text-left">
              <thead className="bg-surface-subtle border-b border-border-subtle text-[11px] uppercase tracking-[0.055em] text-neutral-500">
                <tr>
                  <th className="py-2.5 px-3 w-40">Time Window</th>
                  {DAYS.map((day) => (
                    <th
                      key={day}
                      className={`py-2.5 px-3 ${
                        day === defaultDay ? "text-brand-700 bg-brand-50/40" : ""
                      }`}
                    >
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {periods.map((period, pIdx) => {
                  const isNowBand = pIdx === activeTimeBand;
                  return (
                    <tr key={period} className={`relative ${isNowBand ? "bg-brand-50/15" : ""}`}>
                      <td className="py-3 px-3 align-top font-mono text-[11px] text-neutral-600 tabular-nums whitespace-nowrap border-r border-border-subtle">
                        <div className="flex items-center gap-1.5">
                          {isNowBand && <span className="w-1.5 h-1.5 rounded-full bg-brand-600 shrink-0 animate-pulse [animation-duration:2s] motion-reduce:animate-none" />}
                          <span>{period}</span>
                        </div>
                      </td>
                      {DAYS.map((day) => {
                        const match = slots.find(
                          (s) => s.day === day && s.timeSlot.replace(" - ", " – ") === period
                        );
                        return (
                          <td
                            key={day}
                            className={`p-2 align-top ${day === defaultDay ? "bg-brand-50/20" : ""}`}
                          >
                            {match ? (
                              <div
                                onClick={onSelectSlot ? () => onSelectSlot(match) : undefined}
                                className={`rounded-[8px] border-l-[3px] p-2.5 space-y-1 transition-all duration-150 ${getSubjectTone(
                                  match.subjectCode
                                )} ${
                                  onSelectSlot
                                    ? "cursor-pointer hover:shadow-card hover:-translate-y-0.5 active:scale-[0.98]"
                                    : ""
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="font-mono text-[10px] font-semibold text-neutral-600">
                                    {match.subjectCode}
                                  </span>
                                  <span className="text-[10px] font-mono text-neutral-500">{match.room}</span>
                                </div>
                                <p className="text-xs font-medium leading-snug line-clamp-2">
                                  {match.subjectName}
                                </p>
                                <p className="text-[10px] text-neutral-500 truncate">
                                  {match.facultyName}
                                </p>
                              </div>
                            ) : (
                              <div className="h-14 rounded-[8px] border border-dashed border-border-subtle flex items-center justify-center text-[10px] text-neutral-400">
                                —
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
