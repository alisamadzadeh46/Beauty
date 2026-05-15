"use client";

import { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type Column<T> = {
  key: string;
  header: string;
  render?: (row: T) => ReactNode;
  className?: string;
};

type Props<T> = {
  columns: Column<T>[];
  rows: T[];
  loading?: boolean;
  empty?: string;
  onRowClick?: (row: T) => void;
};

export function DataTable<T extends { id?: number | string; uuid?: string }>({
  columns, rows, loading, empty = "No records.", onRowClick,
}: Props<T>) {
  return (
    <div className="card overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-ink-50 text-left text-xs uppercase tracking-wider text-ink-500">
          <tr>{columns.map((c) => <th key={c.key} className={cn("px-4 py-3", c.className)}>{c.header}</th>)}</tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-ink-500">Loading…</td></tr>
          ) : rows.length === 0 ? (
            <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-ink-500">{empty}</td></tr>
          ) : (
            rows.map((row) => (
              <tr
                key={(row.id ?? row.uuid) as React.Key}
                onClick={() => onRowClick?.(row)}
                className={cn("border-t border-ink-50", onRowClick && "cursor-pointer hover:bg-ink-50")}
              >
                {columns.map((c) => (
                  <td key={c.key} className={cn("px-4 py-3", c.className)}>
                    {c.render
                      ? c.render(row)
                      : (row as unknown as Record<string, ReactNode>)[c.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
