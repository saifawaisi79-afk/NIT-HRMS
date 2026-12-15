import React from "react";
import { Breadcrumbs, BreadcrumbItem } from "./Breadcrumbs";

export interface PageHeaderProps {
  breadcrumbs?: BreadcrumbItem[];
  title: string;
  subtitle?: string;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  breadcrumbs,
  title,
  subtitle,
  meta,
  actions,
  className = "",
}) => {
  return (
    <header className={`space-y-2 pb-5 border-b border-border-subtle ${className}`}>
      {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="page-title">{title}</h1>
            {meta && <div className="flex items-center gap-2 text-xs text-neutral-500">{meta}</div>}
          </div>
          {subtitle && (
            <p className="text-[13px] text-neutral-600 leading-relaxed max-w-2xl">{subtitle}</p>
          )}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-end">
            {actions}
          </div>
        )}
      </div>
    </header>
  );
};
