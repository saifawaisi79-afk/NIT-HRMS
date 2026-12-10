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
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[11px] text-slate-500 mb-2">
      <Link
        href="/"
        className="flex items-center text-slate-400 hover:text-slate-700 transition"
        title="Dashboard"
      >
        <Home className="w-3 h-3" />
      </Link>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <React.Fragment key={index}>
            <ChevronRight className="w-3 h-3 text-slate-300 shrink-0" />
            {isLast || !item.href ? (
              <span className="font-medium text-slate-700 truncate max-w-[180px]">
                {item.label}
              </span>
            ) : (
              <Link
                href={item.href}
                className="hover:text-slate-700 transition truncate max-w-[150px]"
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
