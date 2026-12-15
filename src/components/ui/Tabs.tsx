"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export interface TabItem {
  id: string;
  label: string;
  count?: number | string;
  icon?: React.ComponentType<{ className?: string }>;
}

export interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  layoutId?: string;
  variant?: "pill" | "underline";
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  items,
  activeId,
  onChange,
  layoutId = "tabs-indicator",
  variant = "pill",
  className = "",
}) => {
  const prefersReduced = useReducedMotion();

  if (variant === "underline") {
    return (
      <div
        role="tablist"
        className={`flex items-center gap-1 border-b border-border-subtle max-w-full overflow-x-auto ${className}`}
      >
        {items.map((item) => {
          const isActive = item.id === activeId;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(item.id)}
              className={`relative px-3 py-2.5 text-xs font-medium whitespace-nowrap flex items-center gap-1.5 transition-colors duration-150 focus-visible:outline-none focus-ring rounded-t-[6px] ${
                isActive ? "text-neutral-900 font-semibold" : "text-neutral-500 hover:text-neutral-800"
              }`}
            >
              {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
              <span>{item.label}</span>
              {item.count !== undefined && (
                <span className="text-[11px] font-mono text-neutral-400 tabular-nums">({item.count})</span>
              )}
              {isActive &&
                (prefersReduced ? (
                  <span className="absolute bottom-0 inset-x-1 h-[2px] bg-brand-700 rounded-full" />
                ) : (
                  <motion.span
                    layoutId={`${layoutId}-underline`}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute bottom-0 inset-x-1 h-[2px] bg-brand-700 rounded-full"
                  />
                ))}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      className={`inline-flex items-center gap-0.5 p-1 rounded-[8px] bg-surface-sunken max-w-full overflow-x-auto ${className}`}
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={`relative px-3 py-1.5 text-xs font-medium rounded-[6px] whitespace-nowrap flex items-center gap-1.5 transition-colors duration-150 focus-visible:outline-none focus-ring z-10 ${
              isActive ? "text-neutral-900 font-semibold" : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            {isActive &&
              (prefersReduced ? (
                <span className="absolute inset-0 bg-surface rounded-[6px] shadow-card -z-10" />
              ) : (
                <motion.span
                  layoutId={layoutId}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 bg-surface rounded-[6px] shadow-card -z-10"
                />
              ))}
            {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span className="text-[11px] font-mono text-neutral-400 tabular-nums">{item.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
};
