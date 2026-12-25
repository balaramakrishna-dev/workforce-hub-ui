"use client";

import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { Table, TableActions } from "@/components";
import type { Column } from "@/components/ui/Table";
import type { ApplicationListItem } from "@/types";
import { cn } from "@/lib/utils";
import { ROUTES, getApplicationColor } from "@/constants";

interface ApplicationListProps {
  readonly applications: ApplicationListItem[];
  readonly isLoading?: boolean;
  readonly onEdit?: (application: ApplicationListItem) => void;
  readonly onDelete?: (application: ApplicationListItem) => void;
  readonly onRegenerateKey?: (application: ApplicationListItem) => void;
}

const formatDate = (dateString: string | null) => {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function ApplicationList({
  applications,
  isLoading,
  onEdit,
  onDelete,
  onRegenerateKey,
}: ApplicationListProps) {
  const columns: Column<ApplicationListItem>[] = [
    {
      key: "color",
      header: "",
      width: "40px",
      render: (_, app) => (
        <div
          className="w-3 h-3 rounded-full"
          style={{ backgroundColor: app.color || getApplicationColor(app.name) }}
        />
      ),
    },
    {
      key: "name",
      header: "Application Name",
      render: (_, app) => (
        <Link
          href={ROUTES.APPLICATIONS.DETAIL(app.id)}
          className="text-responsive-xs font-medium text-blue-600 hover:text-blue-800 hover:underline truncate block"
        >
          {app.name}
        </Link>
      ),
    },
    {
      key: "code",
      header: "Code",
      width: "100px",
      render: (_, app) => (
        <code className="text-responsive-xs px-2 py-0.5 bg-gray-100 rounded text-gray-800 font-mono">
          {app.code}
        </code>
      ),
    },
    {
      key: "base_url",
      header: "Base URL",
      render: (value) => (
        <span className="text-responsive-xs text-gray-600 truncate block">{value as string}</span>
      ),
    },
    {
      key: "api_key_prefix",
      header: "API Key Prefix",
      width: "150px",
      render: (value) => (
        <code className="text-responsive-xs px-2 py-0.5 bg-gray-100 rounded text-gray-800 font-mono">
          {value as string}***
        </code>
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
      key: "created_at",
      header: "Created",
      width: "120px",
      render: (value) => (
        <span className="text-responsive-xs text-gray-500">{formatDate(value as string)}</span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      width: "120px",
      render: (_, app) => (
        <div className="flex items-center gap-1">
          {onRegenerateKey && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRegenerateKey(app);
              }}
              className={cn(
                "p-1.5 rounded transition-colors cursor-pointer",
                "text-gray-400 hover:text-blue-600 hover:bg-blue-50"
              )}
              title="Regenerate API Key"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
          <TableActions row={app} onEdit={onEdit} onDelete={onDelete} />
        </div>
      ),
    },
  ];

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <Table
        columns={columns}
        data={applications}
        keyExtractor={(app) => app.id}
        isLoading={isLoading}
        emptyMessage="No applications found"
        shimmerRows={5}
      />
    </div>
  );
}
