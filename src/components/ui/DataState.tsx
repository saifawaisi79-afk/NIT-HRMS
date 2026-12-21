"use client";

import React, { useState, useEffect } from "react";
import { TableSkeleton, CardSkeleton, ListSkeleton } from "./SkeletonLoader";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";

export interface DataStateProps {
  isLoading?: boolean;
  delayMs?: number; // Minimum loading duration before showing skeleton (default 200ms to prevent flicker)
  error?: string | Error | null;
  onRetry?: () => void;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  emptyIcon?: React.ComponentType<{ className?: string }>;
  variant?: "table" | "card" | "list" | "custom";
  skeleton?: React.ReactNode;
  skeletonRows?: number;
  skeletonColumns?: number;
  children: React.ReactNode;
  className?: string;
}

export const DataState: React.FC<DataStateProps> = ({
  isLoading = false,
  delayMs = 200,
  error,
  onRetry,
  isEmpty = false,
  emptyTitle = "No records found",
  emptyDescription,
  emptyActionLabel,
  onEmptyAction,
  emptyIcon,
  variant = "table",
  skeleton,
  skeletonRows = 5,
  skeletonColumns = 5,
  children,
  className = "",
}) => {
  const [showSkeleton, setShowSkeleton] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isLoading) {
      // Only display skeleton if operation takes longer than delayMs (200ms) to avoid visible flashing
      timer = setTimeout(() => {
        setShowSkeleton(true);
      }, delayMs);
    } else {
      setShowSkeleton(false);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isLoading, delayMs]);

  // Loading State
  if (isLoading && showSkeleton) {
    if (skeleton) return <div className={className}>{skeleton}</div>;
    if (variant === "card") return <CardSkeleton className={className} />;
    if (variant === "list") return <ListSkeleton className={className} />;
    return <TableSkeleton rows={skeletonRows} columns={skeletonColumns} className={className} />;
  }

  // Error State
  if (error) {
    return (
      <ErrorState
        error={error}
        onRetry={onRetry}
        className={className}
      />
    );
  }

  // Empty State
  if (isEmpty) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
        icon={emptyIcon}
        className={className}
      />
    );
  }

  // Loaded Content — 150ms fade transition from skeleton without layout shift
  return <div className="animate-fade-in">{children}</div>;
};
