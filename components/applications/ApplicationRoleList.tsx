"use client";

import { Trash2 } from "lucide-react";
import { Table } from "@/components";
import type { Column } from "@/components/ui/Table";
import type { ApplicationRole } from "@/types";
import { cn } from "@/lib/utils";

interface ApplicationRoleListProps {
  readonly roles: ApplicationRole[];
  readonly isLoading?: boolean;
  readonly onDelete?: (role: ApplicationRole) => void;
}

const formatDate = (dateString: string | null) => {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function ApplicationRoleList({
  roles,
  isLoading,
  onDelete,
}: ApplicationRoleListProps) {
  const columns: Column<ApplicationRole>[] = [
    {
      key: "role_name",
      header: "Role Name",
      render: (_, role) => (
        <span className="text-responsive-xs font-medium text-gray-900">
          {role.role_name}
        </span>
      ),
    },
    {
      key: "role_code",
      header: "Code",
      width: "120px",
      render: (_, role) => (
        <code className="text-responsive-xs px-2 py-0.5 bg-gray-100 rounded text-gray-800 font-mono">
          {role.role_code}
        </code>
      ),
    },
    {
      key: "description",
      header: "Description",
      render: (value) => (
        <span className="text-responsive-xs text-gray-600 truncate block">
          {(value as string) || "—"}
        </span>
      ),
    },
    {
      key: "is_default",
      header: "Default",
      width: "100px",
      render: (value) => (
        <span
          className={cn(
            "inline-flex items-center px-2 py-0.5 rounded-full text-responsive-xs font-medium",
            value
              ? "bg-blue-50 text-blue-700"
              : "bg-gray-100 text-gray-600"
          )}
        >
          {value ? "Yes" : "No"}
        </span>
      ),
    },
    {
      key: "created_at",
      header: "Created",
      width: "120px",
      render: (value) => (
        <span className="text-responsive-xs text-gray-500">
          {formatDate(value as string)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      width: "80px",
      render: (_, role) => (
        <div className="flex items-center gap-1">
          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(role);
              }}
              className={cn(
                "p-1.5 rounded transition-colors cursor-pointer",
                "text-gray-400 hover:text-red-600 hover:bg-red-50"
              )}
              title="Delete"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      data={roles}
      keyExtractor={(role) => role.id}
      isLoading={isLoading}
      emptyMessage="No roles found. Add your first role."
      shimmerRows={3}
    />
  );
}
