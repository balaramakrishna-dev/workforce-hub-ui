"use client";

import Link from "next/link";
import { Edit2, Trash2, Users } from "lucide-react";
import { Table } from "@/components";
import type { Column } from "@/components/ui/Table";
import type { ProjectListItem } from "@/types";
import { cn } from "@/lib/utils";
import ProjectStatusBadge from "./ProjectStatusBadge";
import ProjectPriorityBadge from "./ProjectPriorityBadge";

interface ProjectListProps {
  readonly projects: ProjectListItem[];
  readonly isLoading?: boolean;
  readonly onEdit?: (project: ProjectListItem) => void;
  readonly onDelete?: (project: ProjectListItem) => void;
}

export default function ProjectList({
  projects,
  isLoading,
  onEdit,
  onDelete,
}: ProjectListProps) {
  const columns: Column<ProjectListItem>[] = [
    {
      key: "name",
      header: "Project",
      width: "220px",
      className: "whitespace-nowrap",
      render: (_, project) => (
        <Link href={`/all-projects/projects/${project.id}`} className="block min-w-0">
          <div className="text-xs font-medium text-gray-900 truncate hover:text-blue-600 transition-colors">
            {project.name}
          </div>
          <div className="text-[10px] text-gray-500">{project.code}</div>
        </Link>
      ),
    },
    {
      key: "client_name",
      header: "Client",
      width: "150px",
      className: "whitespace-nowrap",
      render: (value, project) => (
        <Link href={`/all-projects/projects/${project.id}`} className="text-xs text-gray-600 block">
          {(value as string) || "—"}
        </Link>
      ),
    },
    {
      key: "delivery_manager_name",
      header: "Delivery Manager",
      width: "160px",
      className: "whitespace-nowrap",
      render: (value, project) => (
        <Link href={`/all-projects/projects/${project.id}`} className="text-xs text-gray-600 block">
          {(value as string) || "—"}
        </Link>
      ),
    },
    {
      key: "status",
      header: "Status",
      width: "100px",
      className: "whitespace-nowrap",
      render: (_, project) => (
        <Link href={`/all-projects/projects/${project.id}`} className="block">
          <ProjectStatusBadge status={project.status} />
        </Link>
      ),
    },
    {
      key: "priority",
      header: "Priority",
      width: "100px",
      className: "whitespace-nowrap",
      render: (_, project) => (
        <Link href={`/all-projects/projects/${project.id}`} className="block">
          <ProjectPriorityBadge priority={project.priority} />
        </Link>
      ),
    },
    {
      key: "member_count",
      header: "Members",
      width: "90px",
      className: "whitespace-nowrap text-center",
      render: (value, project) => (
        <Link href={`/all-projects/projects/${project.id}`} className="flex items-center justify-center gap-1">
          <Users className="w-3 h-3 text-gray-400" />
          <span className="text-xs text-gray-600">{value as number}</span>
        </Link>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      width: "80px",
      render: (_, project) => (
        <div className="flex items-center gap-1">
          {onEdit && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(project);
              }}
              className={cn(
                "p-1.5 rounded transition-colors cursor-pointer",
                "text-gray-400 hover:text-blue-600 hover:bg-blue-50"
              )}
              title="Edit Project"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(project);
              }}
              className={cn(
                "p-1.5 rounded transition-colors cursor-pointer",
                "text-gray-400 hover:text-red-600 hover:bg-red-50"
              )}
              title="Delete Project"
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
        data={projects}
        keyExtractor={(project) => project.id}
        isLoading={isLoading}
        emptyMessage="No projects found"
        shimmerRows={5}
      />
    </div>
  );
}
