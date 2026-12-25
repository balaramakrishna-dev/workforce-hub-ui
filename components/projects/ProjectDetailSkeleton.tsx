"use client";

import { cn } from "@/lib/utils";

function ShimmerBox({ className }: Readonly<{ className?: string }>) {
  return (
    <div
      className={cn(
        "rounded bg-linear-to-r from-gray-200 via-gray-100 to-gray-200 bg-size-[200%_100%] animate-shimmer",
        className
      )}
    />
  );
}

export default function ProjectDetailSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header Skeleton */}
      <div className="flex items-center gap-3">
        <ShimmerBox className="w-8 h-8 rounded-lg" />
        <ShimmerBox className="h-6 w-48" />
      </div>

      {/* Hero Skeleton */}
      <ShimmerBox className="h-48 rounded-xl" />

      {/* Stats Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <ShimmerBox key={i} className="h-24 rounded-xl" />
        ))}
      </div>

      {/* Content Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ShimmerBox className="h-64 rounded-xl" />
        </div>
        <ShimmerBox className="h-64 rounded-xl" />
      </div>
    </div>
  );
}
