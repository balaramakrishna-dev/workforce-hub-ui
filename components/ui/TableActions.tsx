"use client";

import * as React from "react";
import { Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface TableActionsProps<T> {
  readonly row: T;
  readonly onEdit?: (row: T) => void;
  readonly onDelete?: (row: T) => void;
}

function TableActions<T>({ row, onEdit, onDelete }: TableActionsProps<T>) {
  return (
    <div className="flex items-center gap-1">
      {onEdit && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEdit(row);
          }}
          className={cn(
            "p-1.5 rounded transition-colors cursor-pointer",
            "text-gray-400 hover:text-blue-600 hover:bg-blue-50"
          )}
          title="Edit"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(row);
          }}
          className={cn(
            "p-1.5 rounded transition-colors cursor-pointer",
            "text-gray-400 hover:text-red-600 hover:bg-red-50"
          )}
          title="Delete"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

export default TableActions;
