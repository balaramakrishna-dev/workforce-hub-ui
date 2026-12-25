"use client";

import { cn } from "@/lib/utils";

interface ProjectStatCardProps {
  readonly icon: React.ElementType;
  readonly label: string;
  readonly value: string;
  readonly subValue?: string;
  readonly iconBg: string;
}

export default function ProjectStatCard({
  icon: Icon,
  label,
  value,
  subValue,
  iconBg,
}: ProjectStatCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-sm transition-shadow">
      <div className="flex items-start gap-3">
        <div className={cn("p-2 rounded-lg", iconBg)}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">
            {label}
          </p>
          <p className="text-sm font-semibold text-gray-900 mt-0.5 truncate">
            {value}
          </p>
          {subValue && (
            <p className="text-xs text-gray-500 mt-0.5 truncate">{subValue}</p>
          )}
        </div>
      </div>
    </div>
  );
}
