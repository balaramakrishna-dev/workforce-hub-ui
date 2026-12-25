"use client";

import type { UserRole } from "@/types";
import { formatRole } from "@/utils/format";
import { getRoleBadgeColor } from "@/constants/roleColors";

interface UserRoleBadgeProps {
  readonly role: UserRole;
}

export default function UserRoleBadge({ role }: UserRoleBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${getRoleBadgeColor(role)}`}
    >
      {formatRole(role)}
    </span>
  );
}
