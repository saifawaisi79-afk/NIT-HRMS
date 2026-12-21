"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp, ArrowUpDown, Columns, Search, SlidersHorizontal, Download } from "lucide-react";
import { POPOVER_VARIANTS } from "@/lib/motion";
import { TableSkeleton } from "./SkeletonLoader";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";
import { Pagination } from "./Pagination";
import { Button } from "./Button";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: "left" | "right" | "center";
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  cell: (row: T, index: number) => React.ReactNode;
  hideOnMobile?: boolean;
  defaultHidden?: boolean;
  width?: string;
}

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  keyExtractor: (row: T, index: number) => string;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  searchPlaceholder?: string;
  searchFilter?: (row: T, query: string) => boolean;
  filterSlot?: React.ReactNode;
  toolbarExtra?: React.ReactNode;
  onExportCsv?: (visibleRows: T[]) => void;
  onRowClick?: (row: T) => void;
  mobileCardRender?: (row: T, index: number) => React.ReactNode;
  pageSizeOptions?: number[];
  defaultPageSize?: number;
  enableDensityToggle?: boolean;
  enableColumnToggle?: boolean;
  className?: string;
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  isLoading = false,
  error = null,
  onRetry,
  emptyTitle = "No records available",
  emptyDescription = "Adjust filters or create a new entry to populate this view.",
  emptyActionLabel,
  onEmptyAction,
  searchPlaceholder = "Search records...",
  searchFilter,
  filterSlot,
  toolbarExtra,
  onExportCsv,
  onRowClick,
  mobileCardRender,
  defaultPageSize = 10,
  enableDensityToggle = true,
  enableColumnToggle = true,
  className = "",
}: DataTableProps<T>) {
  const prefersReduced = useReducedMotion();
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [density, setDensity] = useState<"comfortable" | "compact">("comfortable");
  const [hiddenCols, setHiddenCols] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    columns.forEach((c) => {
      if (c.defaultHidden) init[c.key] = true;
    });
    return init;
  });
  const [showColMenu, setShowColMenu] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const visibleColumns = useMemo(
    () => columns.filter((col) => !hiddenCols[col.key]),
    [columns, hiddenCols]
  );

  const processed = useMemo(() => {
    let rows = data;
    if (query.trim() && searchFilter) {
      rows = rows.filter((r) => searchFilter(r, query.trim().toLowerCase()));
    }
    if (sortKey) {
      const col = columns.find((c) => c.key === sortKey);
      if (col && col.sortValue) {
        const getter = col.sortValue;
        rows = [...rows].sort((a, b) => {
          const av = getter(a);
          const bv = getter(b);
          if (typeof av === "number" && typeof bv === "number") {
            return sortDir === "asc" ? av - bv : bv - av;
          }
          return sortDir === "asc"
            ? String(av).localeCompare(String(bv))
            : String(bv).localeCompare(String(av));
        });
      }
    }
    return rows;
  }, [data, query, searchFilter, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(processed.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = useMemo(
    () => processed.slice((safePage - 1) * pageSize, safePage * pageSize),
    [processed, safePage, pageSize]
  );

  const handleSort = (colKey: string) => {
    if (sortKey === colKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(colKey);
      setSortDir("asc");
    }
    setCurrentPage(1);
  };

  if (isLoading) {
    return <TableSkeleton rows={6} columns={Math.min(6, columns.length)} className={className} />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={onRetry} className={className} />;
  }

  return (
    <div className={`rounded-[14px] bg-surface shadow-card overflow-hidden ${className}`}>
      {/* Toolbar */}
      {(searchFilter || filterSlot || enableDensityToggle || enableColumnToggle || onExportCsv || toolbarExtra) && (
        <div className="p-3.5 sm:px-4 border-b border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-raised">
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
            {searchFilter && (
              <div className="relative w-full sm:max-w-xs">
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.6} />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder={searchPlaceholder}
                  className="w-full h-8 pl-8 pr-3 text-xs bg-surface text-neutral-900 border border-neutral-200 rounded-[6px] placeholder:text-neutral-400 focus:outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] transition-colors"
                />
              </div>
            )}
            {filterSlot}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0 self-start sm:self-auto">
            {toolbarExtra}
            {enableDensityToggle && (
              <button
                type="button"
                onClick={() => setDensity((d) => (d === "comfortable" ? "compact" : "comfortable"))}
                title={`Switch to ${density === "comfortable" ? "compact" : "comfortable"} row density`}
                className="h-8 px-2.5 rounded-[6px] border border-neutral-200 bg-surface hover:bg-surface-subtle text-neutral-600 hover:text-neutral-900 text-xs inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-ring"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span className="hidden md:inline capitalize">{density}</span>
              </button>
            )}
            {enableColumnToggle && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowColMenu((v) => !v)}
                  aria-expanded={showColMenu}
                  title="Toggle visible columns"
                  className="h-8 px-2.5 rounded-[6px] border border-neutral-200 bg-surface hover:bg-surface-subtle text-neutral-600 hover:text-neutral-900 text-xs inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-ring"
                >
                  <Columns className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span className="hidden md:inline">Columns</span>
                </button>
                <AnimatePresence>
                  {showColMenu && (
                    <>
                      <div className="fixed inset-0 z-20" onClick={() => setShowColMenu(false)} />
                      <motion.div
                        initial={prefersReduced ? false : "hidden"}
                        animate="visible"
                        exit={prefersReduced ? undefined : "exit"}
                        variants={POPOVER_VARIANTS}
                        style={{ transformOrigin: "top right" }}
                        className="absolute right-0 top-full mt-1.5 w-48 p-1.5 bg-surface rounded-[10px] shadow-popover border border-neutral-200 z-30 text-xs"
                      >
                        <p className="px-2 py-1 overline-label">Visible Columns</p>
                        <div className="space-y-0.5 mt-1">
                          {columns.map((col) => {
                            const checked = !hiddenCols[col.key];
                            return (
                              <label
                                key={col.key}
                                className="flex items-center gap-2 px-2 py-1.5 rounded-[6px] hover:bg-surface-subtle cursor-pointer text-neutral-700 transition-colors duration-150"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() =>
                                    setHiddenCols((prev) => ({
                                      ...prev,
                                      [col.key]: !prev[col.key],
                                    }))
                                  }
                                  className="rounded border-neutral-300 text-brand-700 focus:ring-brand-600"
                                />
                                <span className="truncate">{col.header}</span>
                              </label>
                            );
                          })}
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            )}
            {onExportCsv && (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Download className="w-3.5 h-3.5" />}
                onClick={() => onExportCsv(processed)}
              >
                Export CSV
              </Button>
            )}
          </div>
        </div>
      )}

      {processed.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title={emptyTitle}
            description={query ? `No records matched "${query}".` : emptyDescription}
            actionLabel={query ? "Clear search" : emptyActionLabel}
            onAction={
              query
                ? () => {
                    setQuery("");
                    setCurrentPage(1);
                  }
                : onEmptyAction
            }
          />
        </div>
      ) : (
        <>
          {/* Responsive Mobile Cards (<640px) if provided */}
          {mobileCardRender && (
            <div className="sm:hidden divide-y divide-border-subtle">
              {paginatedRows.map((row, idx) => (
                <div
                  key={keyExtractor(row, idx)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`p-3.5 ${onRowClick ? "cursor-pointer active:bg-row-hover" : ""}`}
                >
                  {mobileCardRender(row, idx)}
                </div>
              ))}
            </div>
          )}

          {/* Desktop / Tablet Table */}
          <div className={`${mobileCardRender ? "hidden sm:block" : "block"} overflow-x-auto`}>
            <table className="w-full text-xs text-left border-collapse">
              <thead className="sticky top-0 z-10 bg-surface-subtle border-b border-border-subtle text-neutral-500 uppercase tracking-[0.055em] text-[11px] font-semibold">
                <tr>
                  {visibleColumns.map((col) => {
                    const isSorted = sortKey === col.key;
                    const alignCls =
                      col.align === "right"
                        ? "text-right"
                        : col.align === "center"
                          ? "text-center"
                          : "text-left";

                    return (
                      <th
                        key={col.key}
                        style={col.width ? { width: col.width } : undefined}
                        className={`py-2.5 px-3.5 whitespace-nowrap ${alignCls}`}
                      >
                        {col.sortable && col.sortValue ? (
                          <button
                            type="button"
                            onClick={() => handleSort(col.key)}
                            className={`inline-flex items-center gap-1 hover:text-neutral-900 transition-colors focus-visible:outline-none focus-ring rounded ${
                              col.align === "right" ? "flex-row-reverse" : ""
                            }`}
                          >
                            <span>{col.header}</span>
                            {isSorted ? (
                              <ArrowUp
                                className={`w-3 h-3 text-brand-700 transition-transform duration-200 ease-out ${
                                  sortDir === "desc" ? "rotate-180" : "rotate-0"
                                }`}
                              />
                            ) : (
                              <ArrowUpDown className="w-3 h-3 text-neutral-300" />
                            )}
                          </button>
                        ) : (
                          col.header
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {paginatedRows.map((row, idx) => (
                  <tr
                    key={keyExtractor(row, idx)}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={`${density === "compact" ? "h-9" : "h-12"} hover:bg-row-hover transition-colors ${
                      onRowClick ? "cursor-pointer" : ""
                    }`}
                  >
                    {visibleColumns.map((col) => {
                      const alignCls =
                        col.align === "right"
                          ? "text-right tabular-nums"
                          : col.align === "center"
                            ? "text-center"
                            : "text-left";
                      return (
                        <td
                          key={col.key}
                          className={`${density === "compact" ? "py-1.5" : "py-2.5"} px-3.5 align-middle ${alignCls}`}
                        >
                          {col.cell(row, idx)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {processed.length > Math.min(defaultPageSize, 10) && (
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={processed.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setCurrentPage(1);
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
