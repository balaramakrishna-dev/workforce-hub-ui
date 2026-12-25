"use client";

import { getAvatarColorByIndex, getInitials } from "@/constants";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  readonly name: string;
  readonly index?: number;
  readonly size?: "sm" | "md" | "lg";
  readonly className?: string;
}

const sizeClasses = {
  sm: "w-8 h-8 text-xs",
  md: "w-10 h-10 text-sm",
  lg: "w-12 h-12 text-base",
};

export default function UserAvatar({ name, index = 0, size = "md", className }: UserAvatarProps) {
  const initials = getInitials(name);
  const colors = getAvatarColorByIndex(index);

  return (
    <div
      className={cn(
        "rounded-full flex items-center justify-center font-medium",
        sizeClasses[size],
        colors.bg,
        colors.text,
        className
      )}
    >
      {initials}
    </div>
  );
}
