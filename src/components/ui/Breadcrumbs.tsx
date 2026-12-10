import React from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items }) => {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] text-neutral-500 mb-1.5">
      <Link
        href="/"
        className="flex items-center text-neutral-400 hover:text-neutral-800 transition-colors duration-150 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
        title="Dashboard"
        aria-label="Dashboard"
      >
        <Home className="w-3.5 h-3.5" strokeWidth={1.5} />
      </Link>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <React.Fragment key={index}>
            <ChevronRight className="w-3 h-3 text-neutral-300 shrink-0" strokeWidth={1.5} />
            {isLast || !item.href ? (
              <span className="font-medium text-neutral-700 truncate max-w-[220px]">
                {item.label}
              </span>
            ) : (
              <Link
                href={item.href}
                className="text-neutral-500 hover:text-neutral-800 transition-colors duration-150 truncate max-w-[180px] rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
              >
                {item.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
