"use client";

interface PracticeColorBadgeProps {
  readonly color: string;
}

export default function PracticeColorBadge({ color }: PracticeColorBadgeProps) {
  return (
    <div
      className="w-3 h-3 rounded-full"
      style={{ backgroundColor: color }}
    />
  );
}
