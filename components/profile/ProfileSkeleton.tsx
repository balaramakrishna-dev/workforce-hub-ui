"use client";

function ShimmerBox({ className }: { readonly className: string }) {
  return (
    <div
      className={`rounded bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 bg-[length:200%_100%] animate-shimmer ${className}`}
    />
  );
}

export default function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header Skeleton */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-start gap-5">
          <ShimmerBox className="w-20 h-20 rounded-full" />
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-3">
              <ShimmerBox className="h-6 w-48" />
              <ShimmerBox className="h-5 w-24 rounded-full" />
            </div>
            <ShimmerBox className="h-4 w-56" />
            <ShimmerBox className="h-4 w-32" />
          </div>
        </div>
      </div>

      {/* Sections Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map((section) => (
          <div key={section} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
              <div className="flex items-center gap-2">
                <ShimmerBox className="w-4 h-4" />
                <ShimmerBox className="h-4 w-32" />
              </div>
            </div>
            <div className="divide-y divide-gray-100">
              {[1, 2, 3].map((field) => (
                <div key={field} className="px-4 py-3 flex items-center justify-between">
                  <ShimmerBox className="h-3 w-24" />
                  <ShimmerBox className="h-3 w-32" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
