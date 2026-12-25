"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: string;
  width?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  render?: (value: any, row: T, index: number) => React.ReactNode;
  className?: string;
}

interface TableProps<T> {
  readonly columns: Column<T>[];
  readonly data: T[];
  readonly keyExtractor: (row: T) => string;
  readonly isLoading?: boolean;
  readonly emptyMessage?: string;
  readonly className?: string;
  readonly onRowClick?: (row: T) => void;
  readonly shimmerRows?: number;
}

function ShimmerRow({ columns }: { readonly columns: Column<unknown>[] }) {
  return (
    <tr className="border-b border-gray-100">
      {columns.map((column, index) => (
        <td key={column.key} className="px-4 py-3" style={{ width: column.width }}>
          <div
            className={cn(
              "h-4 rounded bg-linear-to-r from-gray-200 via-gray-100 to-gray-200 bg-[length:200%_100%] animate-shimmer",
              index === 0 ? "w-6" : "w-full max-w-[120px]"
            )}
          />
        </td>
      ))}
    </tr>
  );
}

function TableRow<T>({
  row,
  columns,
  index,
  onRowClick,
}: {
  readonly row: T;
  readonly columns: Column<T>[];
  readonly index: number;
  readonly onRowClick?: (row: T) => void;
}) {
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    // Use requestAnimationFrame for smoother animation timing
    const timer = setTimeout(() => {
      requestAnimationFrame(() => {
        setIsVisible(true);
      });
    }, index * 80);
    return () => clearTimeout(timer);
  }, [index]);

  return (
    <tr
      onClick={() => onRowClick?.(row)}
      className={cn(
        "border-b border-gray-100",
        "hover:bg-gray-50/50",
        onRowClick && "cursor-pointer"
      )}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateY(0)" : "translateY(8px)",
        transition: "opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1), transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
      }}
    >
      {columns.map((column) => {
        const value = (row as Record<string, unknown>)[column.key] as T[keyof T];
        return (
          <td
            key={column.key}
            className={cn("px-4 py-3 text-xs text-gray-700", column.className)}
          >
            {column.render ? column.render(value, row, index) : String(value ?? "")}
          </td>
        );
      })}
    </tr>
  );
}

function Table<T>({
  columns,
  data,
  keyExtractor,
  isLoading = false,
  emptyMessage = "No data found",
  className,
  onRowClick,
  shimmerRows = 5,
}: TableProps<T>) {
  if (isLoading) {
    return (
      <div className={cn("overflow-x-auto overflow-y-hidden", className)}>
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-200">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={cn(
                    "px-4 py-2.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap",
                    column.className
                  )}
                  style={{ width: column.width }}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white">
            {Array.from({ length: shimmerRows }).map((_, index) => (
              <ShimmerRow key={index} columns={columns as Column<unknown>[]} />
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-400 text-xs">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={cn("overflow-x-auto overflow-y-hidden", className)}>
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-gray-200">
            {columns.map((column) => (
              <th
                key={column.key}
                className={cn(
                  "px-4 py-2.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap",
                  column.className
                )}
                style={{ width: column.width }}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white">
          {data.map((row, index) => (
            <TableRow
              key={keyExtractor(row)}
              row={row}
              columns={columns}
              index={index}
              onRowClick={onRowClick}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
