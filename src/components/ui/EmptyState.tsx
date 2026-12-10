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
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = Inbox,
  title,
  description,
  actionLabel,
  onAction,
  action,
  className = "",
}) => {
  const effectiveLabel = action?.label || actionLabel;
  const effectiveHandler = action?.onClick || onAction;

  return (
    <div
      className={`flex flex-col items-center justify-center p-8 text-center border border-dashed border-neutral-300 rounded-[10px] bg-surface-subtle ${className}`}
    >
      <div className="w-9 h-9 rounded-[6px] bg-surface border border-neutral-200 flex items-center justify-center text-neutral-500 mb-3">
        <Icon className="w-4 h-4" />
      </div>
      <h3 className="text-xs font-semibold text-neutral-900">{title}</h3>
      {description && (
        <p className="text-[11px] text-neutral-500 mt-1 max-w-sm leading-relaxed">
          {description}
        </p>
      )}
      {effectiveLabel && effectiveHandler && (
        <div className="mt-3.5">
          <Button size="xs" variant="secondary" onClick={effectiveHandler}>
            {effectiveLabel}
          </Button>
        </div>
      )}
    </div>
  );
};
