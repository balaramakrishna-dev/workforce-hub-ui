"use client";

import { useState, useRef, useEffect } from "react";
import { Pencil, Trash2, Search, ChevronDown, X } from "lucide-react";
import { Table, Pagination } from "@/components";
import type { Column } from "@/components/ui/Table";
import type { ApplicationUser, ApplicationRole } from "@/types";
import { cn } from "@/lib/utils";
import { getRoleBadgeColor } from "@/constants/roleColors";

interface ApplicationUserListProps {
  readonly users: ApplicationUser[];
  readonly roles?: ApplicationRole[];
  readonly isLoading?: boolean;
  readonly onEdit?: (user: ApplicationUser) => void;
  readonly onDelete?: (user: ApplicationUser) => void;
  readonly currentPage?: number;
  readonly totalPages?: number;
  readonly totalCount?: number;
  readonly pageSize?: number;
  readonly onPageChange?: (page: number) => void;
  readonly onPageSizeChange?: (pageSize: number) => void;
  readonly onSearch?: (search: string) => void;
  readonly onRoleFilter?: (roleCode: string | null) => void;
  readonly searchValue?: string;
  readonly selectedRoleFilter?: string | null;
}

const formatDate = (dateString: string | null) => {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function ApplicationUserList({
  users,
  roles = [],
  isLoading,
  onEdit,
  onDelete,
  currentPage = 1,
  totalPages = 1,
  totalCount = 0,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
  onSearch,
  onRoleFilter,
  searchValue = "",
  selectedRoleFilter = null,
}: ApplicationUserListProps) {
  const [localSearch, setLocalSearch] = useState(searchValue);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const roleDropdownRef = useRef<HTMLDivElement>(null);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onSearch && localSearch !== searchValue) {
        onSearch(localSearch);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [localSearch, onSearch, searchValue]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (roleDropdownRef.current && !roleDropdownRef.current.contains(event.target as Node)) {
        setIsRoleDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedRole = roles.find(r => r.role_code === selectedRoleFilter);

  const columns: Column<ApplicationUser>[] = [
    {
      key: "user_display_name",
      header: "User Name",
      render: (_, user) => (
        <div>
          <span className="text-responsive-xs font-medium text-gray-900 block">
            {user.user_display_name}
          </span>
          <span className="text-responsive-xs text-gray-500">
            {user.user_email}
          </span>
        </div>
      ),
    },
    {
      key: "role_name",
      header: "Role",
      width: "140px",
      render: (_, user) => (
        <span
          className={cn(
            "inline-flex items-center px-3 py-1 rounded-full text-responsive-xs font-medium border whitespace-nowrap",
            getRoleBadgeColor(user.role_code)
          )}
        >
          {user.role_name}
        </span>
      ),
    },
    {
      key: "assigned_at",
      header: "Assigned",
      width: "120px",
      render: (value) => (
        <span className="text-responsive-xs text-gray-500">
          {formatDate(value as string)}
        </span>
      ),
    },
    {
      key: "is_active",
      header: "Status",
      width: "100px",
      render: (value) => (
        <span
          className={cn(
            "inline-flex items-center px-2 py-0.5 rounded-full text-responsive-xs font-medium",
            value
              ? "bg-green-50 text-green-700"
              : "bg-gray-100 text-gray-600"
          )}
        >
          {value ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      width: "100px",
      render: (_, user) => (
        <div className="flex items-center gap-1">
          {onEdit && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(user);
              }}
              className={cn(
                "p-1.5 rounded transition-colors cursor-pointer",
                "text-gray-400 hover:text-blue-600 hover:bg-blue-50"
              )}
              title="Edit Role"
            >
              <Pencil className="w-3.5 h-3.5" />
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
              title="Remove"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  const showPagination = onPageChange && totalPages > 0;
  const showFilters = onSearch || onRoleFilter;

  return (
    <div>
      {/* Search and Filter Bar */}
      {showFilters && (
        <div className="p-4 border-b border-gray-200 flex items-center gap-3">
          {/* Search Input */}
          {onSearch && (
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search users..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setLocalSearch("");
                    onSearch("");
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {/* Role Filter Dropdown */}
          {onRoleFilter && roles.length > 0 && (
            <div ref={roleDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 text-xs border rounded-lg bg-white transition-colors cursor-pointer",
                  selectedRoleFilter ? "border-blue-300 bg-blue-50" : "border-gray-300",
                  "hover:border-gray-400"
                )}
              >
                <span className={selectedRoleFilter ? "text-blue-700" : "text-gray-600"}>
                  {selectedRole ? selectedRole.role_name : "All Roles"}
                </span>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 transition-transform",
                    selectedRoleFilter ? "text-blue-500" : "text-gray-400",
                    isRoleDropdownOpen && "rotate-180"
                  )}
                />
              </button>

              {isRoleDropdownOpen && (
                <div className="absolute z-50 mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      onRoleFilter(null);
                      setIsRoleDropdownOpen(false);
                    }}
                    className={cn(
                      "w-full px-3 py-2 text-left text-xs transition-colors hover:bg-gray-50",
                      !selectedRoleFilter && "bg-blue-50 text-blue-700"
                    )}
                  >
                    All Roles
                  </button>
                  {roles.map((role) => (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => {
                        onRoleFilter(role.role_code);
                        setIsRoleDropdownOpen(false);
                      }}
                      className={cn(
                        "w-full px-3 py-2 text-left text-xs transition-colors hover:bg-gray-50",
                        selectedRoleFilter === role.role_code && "bg-blue-50 text-blue-700"
                      )}
                    >
                      {role.role_name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Clear Filters */}
          {(localSearch || selectedRoleFilter) && (
            <button
              type="button"
              onClick={() => {
                setLocalSearch("");
                onSearch?.("");
                onRoleFilter?.(null);
              }}
              className="text-xs text-gray-500 hover:text-gray-700 underline"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      <Table
        columns={columns}
        data={users}
        keyExtractor={(user) => user.id}
        isLoading={isLoading}
        emptyMessage="No users assigned. Add your first user."
        shimmerRows={3}
      />
      {showPagination && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={pageSize}
          hasNext={currentPage < totalPages}
          hasPrevious={currentPage > 1}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}
