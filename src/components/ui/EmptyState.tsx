"use client";

import React from "react";
import { Inbox } from "lucide-react";
import { Button } from "./Button";

export interface EmptyStateProps {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  action?: {
    label: string;
    onClick: () => void;
  };
  compact?: boolean;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = Inbox,
  title,
  description,
  actionLabel,
  onAction,
  action,
  compact = false,
  className = "",
}) => {
  const effectiveLabel = action?.label || actionLabel;
  const effectiveHandler = action?.onClick || onAction;

  return (
    <div
      className={`animate-fade-in flex flex-col items-center justify-center ${
        compact ? "p-5" : "p-10"
      } text-center rounded-[14px] border border-dashed border-neutral-300 bg-surface-subtle hero-grain ${className}`}
    >
      <div className="w-10 h-10 rounded-[10px] bg-surface shadow-card flex items-center justify-center text-brand-700 mb-3.5">
        <Icon className="w-4 h-4" />
      </div>
      <h3 className="text-base font-serif font-medium text-neutral-900">{title}</h3>
      {description && (
        <p className="text-xs text-neutral-500 mt-1.5 max-w-sm leading-relaxed">
          {description}
        </p>
      )}
      {effectiveLabel && effectiveHandler && (
        <div className="mt-4">
          <Button size="sm" variant="secondary" onClick={effectiveHandler}>
            {effectiveLabel}
          </Button>
        </div>
      )}
    </div>
  );
};
