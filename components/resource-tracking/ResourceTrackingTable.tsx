"use client";

import { Table, Pagination, PracticeCodeColorBadge } from "@/components";
import { UserAvatar } from "@/components/employees";
import { usePractices } from "@/hooks/usePractices";
import type { Column } from "@/components/ui/Table";
import type { ResourceItem } from "@/types";

interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

interface ResourceTrackingTableProps {
  readonly resources: ResourceItem[];
  readonly isLoading?: boolean;
  readonly pagination?: PaginationInfo;
  readonly onPageChange?: (page: number) => void;
  readonly onPageSizeChange?: (pageSize: number) => void;
}

export default function ResourceTrackingTable({
  resources,
  isLoading,
  pagination,
  onPageChange,
  onPageSizeChange,
}: ResourceTrackingTableProps) {
  const { getPracticeColor } = usePractices();

  const columns: Column<ResourceItem>[] = [
    {
      key: "display_name",
      header: "Name",
      width: "250px",
      render: (_, resource, index) => (
        <div className="flex items-center gap-3">
          <UserAvatar name={resource.display_name} index={index} size="sm" />
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-900 truncate">{resource.display_name}</p>
            <p className="text-xs text-gray-500 truncate">{resource.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "client_projects",
      header: "Projects",
      width: "280px",
      render: (_, resource) => {
        if (!resource.client_projects || resource.client_projects.length === 0) {
          return <span className="text-xs text-gray-400">—</span>;
        }
        return (
          <div className="flex flex-wrap gap-1">
            {resource.client_projects.map((cp, idx) => (
              <span
                key={idx}
                className="inline-flex items-center px-2 py-0.5 text-xs bg-gray-100 text-gray-700 rounded whitespace-nowrap"
              >
                {cp.client_name || "Internal"} - {cp.project_name}
              </span>
            ))}
          </div>
        );
      },
    },
    {
      key: "practice_code",
      header: "Practice",
      width: "100px",
      render: (value) => {
        if (!value) return <span className="text-xs text-gray-400">—</span>;
        const color = getPracticeColor(value as string);
        return <PracticeCodeColorBadge code={value as string} color={color} />;
      },
    },
    {
      key: "total_allocations",
      header: "Total",
      width: "70px",
      className: "text-center",
      render: (value) => (
        <span className="text-xs font-medium text-gray-900 whitespace-nowrap">{value}</span>
      ),
    },
    {
      key: "billable_count",
      header: "Billable",
      width: "80px",
      className: "text-center",
      render: (value) =>
        Number(value) > 0 ? (
          <span className="inline-flex items-center justify-center min-w-6 h-6 px-2 text-xs font-medium bg-green-100 text-green-700 rounded-full whitespace-nowrap">
            {value}
          </span>
        ) : (
          <span className="text-xs text-gray-400 whitespace-nowrap">0</span>
        ),
    },
    {
      key: "buffer_count",
      header: "Buffer",
      width: "80px",
      className: "text-center",
      render: (value) =>
        Number(value) > 0 ? (
          <span className="inline-flex items-center justify-center min-w-6 h-6 px-2 text-xs font-medium bg-amber-100 text-amber-700 rounded-full whitespace-nowrap">
            {value}
          </span>
        ) : (
          <span className="text-xs text-gray-400 whitespace-nowrap">0</span>
        ),
    },
    {
      key: "contract_buffer_count",
      header: "Contract Buffer",
      width: "110px",
      className: "text-center",
      render: (value) =>
        Number(value) > 0 ? (
          <span className="inline-flex items-center justify-center min-w-6 h-6 px-2 text-xs font-medium bg-purple-100 text-purple-700 rounded-full whitespace-nowrap">
            {value}
          </span>
        ) : (
          <span className="text-xs text-gray-400 whitespace-nowrap">0</span>
        ),
    },
    {
      key: "is_active",
      header: "Status",
      width: "80px",
      className: "text-center",
      render: (value) =>
        value ? (
          <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-green-50 text-green-700 rounded-full whitespace-nowrap">
            Active
          </span>
        ) : (
          <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-600 rounded-full whitespace-nowrap">
            Inactive
          </span>
        ),
    },
  ];

  return (
    <>
      <Table
        columns={columns}
        data={resources}
        keyExtractor={(resource) => resource.user_id}
        isLoading={isLoading}
        emptyMessage="No resources found"
        shimmerRows={10}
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
    </>
  );
}
