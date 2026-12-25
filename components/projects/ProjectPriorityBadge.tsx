"use client";

import { cn } from "@/lib/utils";
import type { ProjectPriority } from "@/types";

interface ProjectPriorityBadgeProps {
  readonly priority: ProjectPriority;
}

const PRIORITY_CONFIG: Record<ProjectPriority, { label: string; className: string }> = {
  low: {
    label: "Low",
    className: "bg-gray-50 text-gray-600 border-gray-200",
  },
  medium: {
    label: "Medium",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
  high: {
    label: "High",
    className: "bg-orange-50 text-orange-700 border-orange-200",
  },
  critical: {
    label: "Critical",
    className: "bg-red-50 text-red-700 border-red-200",
  },
};

export default function ProjectPriorityBadge({ priority }: ProjectPriorityBadgeProps) {
  const config = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.medium;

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
