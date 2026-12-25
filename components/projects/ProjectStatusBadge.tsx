"use client";

import { cn } from "@/lib/utils";
import type { ProjectStatus } from "@/types";

interface ProjectStatusBadgeProps {
  readonly status: ProjectStatus;
}

const STATUS_CONFIG: Record<ProjectStatus, { label: string; className: string }> = {
  active: {
    label: "Active",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  on_hold: {
    label: "On Hold",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  completed: {
    label: "Completed",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
  archived: {
    label: "Archived",
    className: "bg-gray-50 text-gray-600 border-gray-200",
  },
};

export default function ProjectStatusBadge({ status }: ProjectStatusBadgeProps) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.active;

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border",
        config.className
      )}
    >
      {config.label}
    </span>
  );
}
