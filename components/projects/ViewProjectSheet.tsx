"use client";

import { useState, useEffect } from "react";
import { Calendar, User, Building2, Briefcase } from "lucide-react";
import { Sheet, SheetHeader, SheetContent } from "@/components";
import { cn } from "@/lib/utils";
import { projectService } from "@/services/projectService";
import { useToast } from "@/components/ui/Toast";
import ProjectStatusBadge from "./ProjectStatusBadge";
import ProjectPriorityBadge from "./ProjectPriorityBadge";
import type { ProjectDetail, ApiErrorResponse } from "@/types";
import { AxiosError } from "axios";

interface ViewProjectSheetProps {
  readonly isOpen: boolean;
  readonly projectId: string | null;
  readonly onClose: () => void;
}

const BILLING_TYPE_LABELS: Record<string, string> = {
  billable: "Billable",
  partial_billable: "Partial Billable",
  non_billable: "Non Billable",
};

function formatDate(dateString: string | null): string {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function DetailRow({
  icon: Icon,
  label,
  value,
  subValue,
}: Readonly<{
  icon?: React.ElementType;
  label: string;
  value: React.ReactNode;
  subValue?: string;
}>) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-gray-100 last:border-0">
      {Icon && (
        <div className="shrink-0 w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center">
          <Icon className="w-4 h-4 text-gray-500" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-medium text-gray-500 uppercase tracking-wide mb-0.5">
          {label}
        </p>
        <p className="text-sm text-gray-900">{value}</p>
        {subValue && (
          <p className="text-xs text-gray-500 mt-0.5">{subValue}</p>
        )}
      </div>
    </div>
  );
}

function ShimmerBox({ className }: Readonly<{ className?: string }>) {
  return (
    <div
      className={cn(
        "rounded bg-linear-to-r from-gray-200 via-gray-100 to-gray-200 bg-size-[200%_100%] animate-shimmer",
        className
      )}
    />
  );
}

function ShimmerContent() {
  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex items-start gap-3 py-3">
            <ShimmerBox className="w-8 h-8 rounded-lg" />
            <div className="flex-1 space-y-2">
              <ShimmerBox className="h-3 w-16" />
              <ShimmerBox className="h-4 w-32" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProjectContent({ project }: Readonly<{ project: ProjectDetail }>) {
  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {project.name}
            </h3>
            <p className="text-sm text-gray-500 font-mono">{project.code}</p>
          </div>
          <div className="flex items-center gap-2">
            <ProjectStatusBadge status={project.status} />
            <ProjectPriorityBadge priority={project.priority} />
          </div>
        </div>
        {project.description && (
          <p className="text-sm text-gray-600 mt-2">{project.description}</p>
        )}
      </div>

      {/* Client Section */}
      {project.client && (
        <div>
          <h4 className="text-xs font-semibold text-gray-900 uppercase tracking-wide mb-2">
            Client Information
          </h4>
          <div className="bg-white border border-gray-200 rounded-lg px-4">
            <DetailRow
              icon={Building2}
              label="Client"
              value={project.client.name}
              subValue={project.client.location}
            />
          </div>
        </div>
      )}

      {/* Team Section */}
      {(project.delivery_manager || project.project_manager) && (
        <div>
          <h4 className="text-xs font-semibold text-gray-900 uppercase tracking-wide mb-2">
            Project Team
          </h4>
          <div className="bg-white border border-gray-200 rounded-lg px-4">
            {project.delivery_manager && (
              <DetailRow
                icon={User}
                label="Delivery Manager"
                value={project.delivery_manager.display_name}
                subValue={project.delivery_manager.email}
              />
            )}
            {project.project_manager && (
              <DetailRow
                icon={User}
                label="Project Manager"
                value={project.project_manager.display_name}
                subValue={project.project_manager.email}
              />
            )}
          </div>
        </div>
      )}

      {/* Project Details Section */}
      <div>
        <h4 className="text-xs font-semibold text-gray-900 uppercase tracking-wide mb-2">
          Project Details
        </h4>
        <div className="bg-white border border-gray-200 rounded-lg px-4">
          <DetailRow
            icon={Briefcase}
            label="Billing Type"
            value={BILLING_TYPE_LABELS[project.billing_type] || project.billing_type}
          />
          <DetailRow
            icon={Calendar}
            label="Start Date"
            value={formatDate(project.start_date)}
          />
          <DetailRow
            icon={Calendar}
            label="End Date"
            value={formatDate(project.end_date)}
          />
        </div>
      </div>

      {/* Meta Section */}
      <div>
        <h4 className="text-xs font-semibold text-gray-900 uppercase tracking-wide mb-2">
          Additional Info
        </h4>
        <div className="bg-white border border-gray-200 rounded-lg px-4">
          <DetailRow
            icon={User}
            label="Created By"
            value={project.creator.display_name}
            subValue={project.creator.email}
          />
          <DetailRow
            icon={Calendar}
            label="Created At"
            value={formatDate(project.created_at)}
          />
          <DetailRow
            icon={Calendar}
            label="Last Updated"
            value={formatDate(project.updated_at)}
          />
        </div>
      </div>
    </div>
  );
}

function renderContent(isLoading: boolean, project: ProjectDetail | null) {
  if (isLoading) {
    return <ShimmerContent />;
  }
  if (project) {
    return <ProjectContent project={project} />;
  }
  return null;
}

export default function ViewProjectSheet({
  isOpen,
  projectId,
  onClose,
}: ViewProjectSheetProps) {
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (!isOpen || !projectId) {
      setProject(null);
      return;
    }

    const fetchProject = async () => {
      setIsLoading(true);
      try {
        const data = await projectService.getById(projectId);
        setProject(data);
      } catch (error) {
        const axiosError = error as AxiosError<ApiErrorResponse>;
        const message =
          axiosError.response?.data?.message || "Failed to load project details";
        toast.error(message);
        onClose();
      } finally {
        setIsLoading(false);
      }
    };

    fetchProject();
  }, [isOpen, projectId, toast, onClose]);

  return (
    <Sheet isOpen={isOpen} onClose={onClose} width={480}>
      <SheetHeader
        title={isLoading ? "Loading..." : project?.name || "Project Details"}
        onClose={onClose}
      />

      <SheetContent>
        {renderContent(isLoading, project)}
      </SheetContent>
    </Sheet>
  );
}
