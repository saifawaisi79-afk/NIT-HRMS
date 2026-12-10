import React from "react";

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  stickyHeader?: boolean;
}

export const Table: React.FC<TableProps> = ({
  stickyHeader = false,
  className = "",
  children,
  ...props
}) => {
  return (
    <div className="w-full overflow-x-auto border border-neutral-200 rounded-[10px] bg-surface shadow-card">
      <table
        className={`w-full text-xs text-left border-collapse ${className}`}
        {...props}
      >
        {children}
      </table>
    </div>
  );
};

export const TableHeader: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({
  className = "",
  children,
  ...props
}) => {
  return (
    <thead
      className={`sticky top-0 z-10 bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-semibold uppercase text-[11px] tracking-[0.06em] select-none ${className}`}
      {...props}
    >
      {children}
    </thead>
  );
};

export const TableBody: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({
  className = "",
  children,
  ...props
}) => {
  return (
    <tbody
      className={`divide-y divide-neutral-200/80 bg-surface font-normal text-neutral-800 ${className}`}
      {...props}
    >
      {children}
    </tbody>
  );
};

export const TableRow: React.FC<React.HTMLAttributes<HTMLTableRowElement>> = ({
  className = "",
  children,
  ...props
}) => {
  return (
    <tr
      className={`h-11 hover:bg-neutral-100/60 transition-colors duration-150 ${className}`}
      {...props}
    >
      {children}
    </tr>
  );
};

export const TableHead: React.FC<React.ThHTMLAttributes<HTMLTableCellElement>> = ({
  className = "",
  children,
  align = "left",
  ...props
}) => {
  return (
    <th
      className={`py-2.5 px-3.5 font-semibold text-neutral-500 whitespace-nowrap ${
        align === "right" ? "text-right" : "text-left"
      } ${className}`}
      {...props}
    >
      {children}
    </th>
  );
};

export const TableCell: React.FC<React.TdHTMLAttributes<HTMLTableCellElement>> = ({
  className = "",
  children,
  align = "left",
  ...props
}) => {
  return (
    <td
      className={`py-2.5 px-3.5 align-middle ${
        align === "right" ? "text-right tabular-nums font-mono" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </td>
  );
};
