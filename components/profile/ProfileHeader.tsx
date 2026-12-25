"use client";

import { Shield } from "lucide-react";
import type { User } from "@/types";
import { formatRole } from "@/utils/format";
import { getRoleBadgeColor } from "@/constants/roleColors";

interface ProfileHeaderProps {
  readonly user: User;
}

export default function ProfileHeader({ user }: ProfileHeaderProps) {
  const initials = `${user.given_name?.charAt(0) || ""}${user.surname?.charAt(0) || ""}`.toUpperCase() || user.display_name?.charAt(0) || "U";

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex items-start gap-5">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-2xl font-semibold shadow-md">
          {initials}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-xl font-semibold text-gray-900">{user.display_name}</h1>
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${getRoleBadgeColor(user.user_role)}`}>
              <Shield className="w-3 h-3" />
              {formatRole(user.user_role)}
            </span>
          </div>
          <p className="text-sm text-gray-500 mb-1">{user.email}</p>
          {user.job_title && (
            <p className="text-sm text-gray-600">{user.job_title}</p>
          )}
          <div className="flex items-center gap-4 mt-3">
            <div className="flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${user.is_active ? "bg-green-500" : "bg-gray-400"}`} />
              <span className="text-xs text-gray-500">{user.is_active ? "Active" : "Inactive"}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
