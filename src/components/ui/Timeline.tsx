import React from "react";
import { StatusDot } from "./StatusDot";
import { SemanticVariant } from "@/lib/tokens";

export interface TimelineItem {
  id: string;
  time: string;
  title: string;
  subtitle?: string;
  meta?: string;
  status?: string;
  variant?: SemanticVariant;
  isCurrent?: boolean;
}

export interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

export const Timeline: React.FC<TimelineProps> = ({ items, className = "" }) => {
  return (
    <div className={`relative space-y-1 ${className}`}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <div
            key={item.id}
            className={`relative flex gap-3.5 rounded-[10px] p-3 transition-colors duration-150 ${
              item.isCurrent
                ? "bg-brand-50/75 shadow-card ring-1 ring-brand-200"
                : "hover:bg-row-hover"
            }`}
          >
            {/* Vertical track & dot */}
            <div className="relative flex flex-col items-center pt-1.5 shrink-0 w-4">
              {item.isCurrent ? (
                <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                  <span className="animate-ping [animation-duration:2s] motion-reduce:hidden absolute inline-flex h-full w-full rounded-full bg-brand-500 opacity-50" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-700" />
                </span>
              ) : (
                <span className="h-2 w-2 rounded-full border-[1.5px] border-neutral-300 bg-surface" />
              )}
              {!isLast && (
                <span
                  aria-hidden="true"
                  className="w-[1px] flex-1 bg-neutral-200 mt-1.5 -mb-3.5"
                />
              )}
            </div>

            {/* Body */}
            <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`text-[13px] ${
                      item.isCurrent ? "text-neutral-900 font-semibold" : "text-neutral-900 font-medium"
                    }`}
                  >
                    {item.title}
                  </span>
                  {item.meta && (
                    <span className="font-mono text-[11px] text-neutral-500">{item.meta}</span>
                  )}
                  {item.isCurrent && (
                    <StatusDot label="In progress" variant="brand" pulse />
                  )}
                </div>
                {item.subtitle && (
                  <p className="text-xs text-neutral-500 mt-0.5 truncate">{item.subtitle}</p>
                )}
              </div>

              <div className="flex sm:flex-col sm:items-end justify-between gap-1 shrink-0">
                <time className="font-mono text-xs font-medium text-neutral-700 tabular-nums">
                  {item.time}
                </time>
                {item.status && !item.isCurrent && (
                  <StatusDot label={item.status} variant={item.variant || "neutral"} />
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
