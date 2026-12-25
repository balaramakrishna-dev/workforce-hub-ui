"use client";

interface PracticeCodeBadgeProps {
  readonly code: string;
}

export default function PracticeCodeBadge({ code }: PracticeCodeBadgeProps) {
  return (
    <span className="px-2 py-0.5 bg-gray-100 rounded text-gray-600 font-mono text-xs">
      {code}
    </span>
  );
}
