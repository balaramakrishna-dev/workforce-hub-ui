"use client";

import { Edit2, Trash2 } from "lucide-react";
import { Table, Pagination } from "@/components";
import type { Column } from "@/components/ui/Table";
import type { ClientListItem } from "@/types";
import { cn } from "@/lib/utils";
import ClientStatusBadge from "./ClientStatusBadge";

interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

interface ClientListProps {
  readonly clients: ClientListItem[];
  readonly isLoading?: boolean;
  readonly onEdit?: (client: ClientListItem) => void;
  readonly onDelete?: (client: ClientListItem) => void;
  readonly pagination?: PaginationInfo;
  readonly onPageChange?: (page: number) => void;
  readonly onPageSizeChange?: (pageSize: number) => void;
}

const formatDate = (dateString: string | null) => {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function ClientList({
  clients,
  isLoading,
  onEdit,
  onDelete,
  pagination,
  onPageChange,
  onPageSizeChange,
}: ClientListProps) {
  const columns: Column<ClientListItem>[] = [
    {
      key: "name",
      header: "Client Name",
      width: "250px",
      className: "whitespace-nowrap",
      render: (value) => (
        <span className="text-xs font-medium text-gray-900">{value as string}</span>
      ),
    },
    {
      key: "location",
      header: "Location",
      className: "whitespace-nowrap",
      render: (value) => (
        <span className="text-xs text-gray-600">{(value as string) || "—"}</span>
      ),
    },
    {
      key: "is_active",
      header: "Status",
      width: "100px",
      className: "whitespace-nowrap",
      render: (_, client) => <ClientStatusBadge isActive={client.is_active} />,
    },
    {
      key: "created_by_name",
      header: "Created By",
      width: "150px",
      className: "whitespace-nowrap",
      render: (value) => (
        <span className="text-xs text-gray-600">{(value as string) || "—"}</span>
      ),
    },
    {
      key: "created_at",
      header: "Created At",
      width: "120px",
      className: "whitespace-nowrap",
      render: (value) => (
        <span className="text-xs text-gray-500">{formatDate(value as string | null)}</span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      width: "100px",
      render: (_, client) => (
        <div className="flex items-center gap-1">
          {onEdit && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(client);
              }}
              className={cn(
                "p-1.5 rounded transition-colors cursor-pointer",
                "text-gray-400 hover:text-blue-600 hover:bg-blue-50"
              )}
              title="Edit Client"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(client);
              }}
              className={cn(
                "p-1.5 rounded transition-colors cursor-pointer",
                "text-gray-400 hover:text-red-600 hover:bg-red-50"
              )}
              title="Delete Client"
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
        data={clients}
        keyExtractor={(client) => client.id}
        isLoading={isLoading}
        emptyMessage="No clients found"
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
