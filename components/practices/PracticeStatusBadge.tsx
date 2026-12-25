"use client";

import { cn } from "@/lib/utils";

interface PracticeStatusBadgeProps {
  readonly isActive: boolean;
}

export default function PracticeStatusBadge({ isActive }: PracticeStatusBadgeProps) {
  return (
    <span
      className={cn(
        "px-2 py-0.5 rounded-full text-xs font-medium",
        isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
      )}
    >
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}
