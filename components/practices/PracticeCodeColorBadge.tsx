"use client";

interface PracticeCodeColorBadgeProps {
  readonly code: string;
  readonly color?: string;
}

export default function PracticeCodeColorBadge({ code, color }: PracticeCodeColorBadgeProps) {
  // If no color is provided, use a default gray badge
  if (!color) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border bg-gray-50 text-gray-700 border-gray-200 whitespace-nowrap">
        {code}
      </span>
    );
  }

  // Convert hex color to RGB for background with opacity
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : { r: 156, g: 163, b: 175 }; // default gray
  };

  const rgb = hexToRgb(color);
  const backgroundColor = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1)`;
  const borderColor = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.3)`;

  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap"
      style={{
        backgroundColor,
        color,
        borderColor,
      }}
    >
      {code}
    </span>
  );
}
