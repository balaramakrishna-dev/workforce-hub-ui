"use client";

import { Shield, UserX, UserCheck, Trash2 } from "lucide-react";
import { Table, Pagination, PracticeCodeColorBadge } from "@/components";
import type { Column } from "@/components/ui/Table";
import type { UserListItem } from "@/types";
import { cn } from "@/lib/utils";
import { usePractices } from "@/hooks/usePractices";
import UserAvatar from "./UserAvatar";
import UserRoleBadge from "./UserRoleBadge";
import UserStatusBadge from "./UserStatusBadge";

interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

interface UserListProps {
  readonly users: UserListItem[];
  readonly isLoading?: boolean;
  readonly onChangeRole?: (user: UserListItem) => void;
  readonly onToggleStatus?: (user: UserListItem) => void;
  readonly onDelete?: (user: UserListItem) => void;
  readonly pagination?: PaginationInfo;
  readonly onPageChange?: (page: number) => void;
  readonly onPageSizeChange?: (pageSize: number) => void;
}

const formatDate = (dateString: string | null) => {
  if (!dateString) return "Never";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function UserList({
  users,
  isLoading,
  onChangeRole,
  onToggleStatus,
  onDelete,
  pagination,
  onPageChange,
  onPageSizeChange,
}: UserListProps) {
  const { getPracticeColor } = usePractices();

  const columns: Column<UserListItem>[] = [
    {
      key: "display_name",
      header: "User",
      width: "280px",
      render: (_, user, index) => (
        <div className="flex items-center gap-3">
          <UserAvatar name={user.display_name} index={index} size="sm" />
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-900 truncate">{user.display_name}</p>
            <p className="text-xs text-gray-500 truncate">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "job_title",
      header: "Job Title",
      render: (value) => (
        <span className="text-xs text-gray-600">{value || "—"}</span>
      ),
    },
    {
      key: "practice_code",
      header: "Practice",
      width: "100px",
      className: "whitespace-nowrap",
      render: (value) => {
        if (!value) return <span className="text-xs text-gray-400">—</span>;
        const color = getPracticeColor(value as string);
        return <PracticeCodeColorBadge code={value as string} color={color} />;
      },
    },
    {
      key: "user_role",
      header: "Role",
      width: "140px",
      render: (_, user) => <UserRoleBadge role={user.user_role} />,
    },
    {
      key: "is_active",
      header: "Status",
      width: "100px",
      render: (_, user) => <UserStatusBadge isActive={user.is_active} />,
    },
    {
      key: "last_login_at",
      header: "Last Login",
      width: "120px",
      render: (value) => (
        <span className="text-xs text-gray-500">{formatDate(value as string | null)}</span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      width: "120px",
      render: (_, user) => (
        <div className="flex items-center gap-1">
          {onChangeRole && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChangeRole(user);
              }}
              className={cn(
                "p-1.5 rounded transition-colors cursor-pointer",
                "text-gray-400 hover:text-purple-600 hover:bg-purple-50"
              )}
              title="Change Role"
            >
              <Shield className="w-3.5 h-3.5" />
            </button>
          )}
          {onToggleStatus && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleStatus(user);
              }}
              className={cn(
                "p-1.5 rounded transition-colors cursor-pointer",
                user.is_active
                  ? "text-gray-400 hover:text-orange-600 hover:bg-orange-50"
                  : "text-gray-400 hover:text-green-600 hover:bg-green-50"
              )}
              title={user.is_active ? "Deactivate User" : "Activate User"}
            >
              {user.is_active ? (
                <UserX className="w-3.5 h-3.5" />
              ) : (
                <UserCheck className="w-3.5 h-3.5" />
              )}
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(user);
              }}
              className={cn(
                "p-1.5 rounded transition-colors cursor-pointer",
                "text-gray-400 hover:text-red-600 hover:bg-red-50"
              )}
              title="Delete User"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <Table
        columns={columns}
        data={users}
        keyExtractor={(user) => user.id}
        isLoading={isLoading}
        emptyMessage="No users found"
        shimmerRows={5}
      />
      {pagination && onPageChange && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalCount={pagination.totalCount}
          pageSize={pagination.pageSize}
          hasNext={pagination.hasNext}
          hasPrevious={pagination.hasPrevious}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}
