"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Users,
  Building2,
  Clock,
  DollarSign,
  Edit2,
  FolderKanban,
  Plus,
} from "lucide-react";
import { Button, ConfirmDialog } from "@/components";
import {
  ProjectStatusBadge,
  ProjectPriorityBadge,
  EditProjectForm,
  AddProjectMemberForm,
  EditProjectMemberForm,
  ProjectDetailSkeleton,
  ProjectStatCard,
  ProjectTeamTable,
  ProjectMemberHistory,
  TeamMember,
} from "@/components/projects";
import { cn } from "@/lib/utils";
import { projectService } from "@/services/projectService";
import { useToast } from "@/components/ui/Toast";
import { PROJECT_MEMBER_ROLE_CONFIG } from "@/constants";
import type { ProjectDetail, ProjectMember, ApiErrorResponse } from "@/types";
import { AxiosError } from "axios";

interface ProjectPageProps {
  readonly params: Promise<{ id: string }>;
}

const BILLING_TYPE_CONFIG: Record<string, { label: string; color: string }> = {
  billable: { label: "Billable", color: "bg-green-50 text-green-700 border-green-200" },
  partial_billable: { label: "Partial Billable", color: "bg-amber-50 text-amber-700 border-amber-200" },
  non_billable: { label: "Non Billable", color: "bg-gray-50 text-gray-600 border-gray-200" },
};

function formatShortDate(dateString: string | null): string {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function ProjectDetailPage({ params }: Readonly<ProjectPageProps>) {
  const { id } = use(params);
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [isEditMemberOpen, setIsEditMemberOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<ProjectMember | null>(null);
  const [deletingMember, setDeletingMember] = useState<TeamMember | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const toast = useToast();

  useEffect(() => {
    const fetchProject = async () => {
      setIsLoading(true);
      try {
        const data = await projectService.getById(id);
        setProject(data);
      } catch (error) {
        const axiosError = error as AxiosError<ApiErrorResponse>;
        const message =
          axiosError.response?.data?.message || "Failed to load project details";
        toast.error(message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProject();
  }, [id, toast]);

  const handleEditMember = (member: TeamMember) => {
    const projectMember = project?.members.find((m) => m.user_id === member.userId);
    if (projectMember) {
      setEditingMember(projectMember);
      setIsEditMemberOpen(true);
    }
  };

  const handleDeleteMember = async () => {
    if (!deletingMember?.userId || !project) return;

    setIsDeleting(true);
    try {
      await projectService.removeMember(project.id, deletingMember.userId);
      const updatedProject = await projectService.getById(project.id);
      setProject(updatedProject);
      toast.success("Member removed successfully");
      setDeletingMember(null);
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message =
        axiosError.response?.data?.message || "Failed to remove member";
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return <ProjectDetailSkeleton />;
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <FolderKanban className="w-12 h-12 text-gray-300 mb-4" />
        <h2 className="text-lg font-medium text-gray-900 mb-1">Project not found</h2>
        <p className="text-sm text-gray-500 mb-4">
          The project you&apos;re looking for doesn&apos;t exist or has been removed.
        </p>
        <Link href="/all-projects">
          <Button variant="secondary" leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}>
            Back to Projects
          </Button>
        </Link>
      </div>
    );
  }

  const billingConfig = BILLING_TYPE_CONFIG[project.billing_type] || BILLING_TYPE_CONFIG.non_billable;

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/all-projects"
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </Link>
          <div className="flex items-center gap-2 text-sm">
            <Link href="/all-projects" className="text-gray-500 hover:text-gray-700">
              Projects
            </Link>
            <span className="text-gray-300">/</span>
            <span className="text-gray-900 font-medium">{project.name}</span>
          </div>
        </div>
        <Button leftIcon={<Edit2 className="w-3.5 h-3.5" />} onClick={() => setIsEditOpen(true)}>
          Edit Project
        </Button>
      </div>

      {/* Edit Project Form */}
      <EditProjectForm
        isOpen={isEditOpen}
        project={project}
        onClose={() => setIsEditOpen(false)}
        onSuccess={(updatedProject) => setProject(updatedProject)}
      />

      {/* Hero Section */}
      <div className="bg-linear-to-br from-blue-50 via-indigo-50 to-purple-50 rounded-xl p-6 border border-blue-100 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-40">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-200 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-200 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2" />
        </div>

        <div className="relative">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-gray-500 font-mono text-sm">{project.code}</span>
                <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full border", billingConfig.color)}>
                  {billingConfig.label}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-3">{project.name}</h1>
              {project.description && (
                <p className="text-gray-600 text-sm max-w-2xl leading-relaxed">
                  {project.description}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 ml-4">
              <ProjectStatusBadge status={project.status} />
              <ProjectPriorityBadge priority={project.priority} />
            </div>
          </div>

          {/* Timeline Bar */}
          <div className="mt-3 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <div>
                  <span className="text-xs text-gray-500">Start Date</span>
                  <p className="text-sm font-medium text-gray-900">{formatShortDate(project.start_date)}</p>
                </div>
              </div>
              <div className="flex-1 flex items-center">
                <div className="h-1 bg-gray-200 rounded-full flex-1 relative">
                  <div className="absolute inset-y-0 left-0 bg-linear-to-r from-blue-500 to-blue-400 rounded-full w-1/3" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <div>
                  <span className="text-xs text-gray-500">End Date</span>
                  <p className="text-sm font-medium text-gray-900">{formatShortDate(project.end_date)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <ProjectStatCard
          icon={Building2}
          label="Client"
          value={project.client?.name || "Not assigned"}
          subValue={project.client?.location}
          iconBg="bg-purple-100 text-purple-600"
        />
        <ProjectStatCard
          icon={Users}
          label="Team Members"
          value={`${project.members?.length || 0} members`}
          iconBg="bg-blue-100 text-blue-600"
        />
        <ProjectStatCard
          icon={DollarSign}
          label="Billing Type"
          value={billingConfig.label}
          iconBg="bg-green-100 text-green-600"
        />
        <ProjectStatCard
          icon={Clock}
          label="Last Updated"
          value={formatShortDate(project.updated_at)}
          iconBg="bg-amber-100 text-amber-600"
        />
        <ProjectStatCard
          icon={Clock}
          label="Created By"
          value={project.creator.display_name}
          subValue={formatShortDate(project.created_at)}
          iconBg="bg-emerald-100 text-emerald-600"
        />
      </div>

      {/* Add Project Member Form */}
      <AddProjectMemberForm
        isOpen={isAddMemberOpen}
        projectId={project.id}
        onClose={() => setIsAddMemberOpen(false)}
        onSuccess={(updatedProject) => setProject(updatedProject)}
      />

      {/* Edit Project Member Form */}
      <EditProjectMemberForm
        isOpen={isEditMemberOpen}
        projectId={project.id}
        member={editingMember}
        onClose={() => {
          setIsEditMemberOpen(false);
          setEditingMember(null);
        }}
        onSuccess={(updatedProject) => setProject(updatedProject)}
      />

      {/* Delete Member Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingMember}
        title="Remove Member"
        message={`Are you sure you want to remove ${deletingMember?.name} from this project?`}
        confirmText="Remove"
        onConfirm={handleDeleteMember}
        onClose={() => setDeletingMember(null)}
        isLoading={isDeleting}
        variant="danger"
      />

      {/* Team Section - Table Format */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">Project Team</h2>
          <Button
            size="sm"
            leftIcon={<Plus className="w-3 h-3" />}
            onClick={() => setIsAddMemberOpen(true)}
          >
            Add Member
          </Button>
        </div>
        <ProjectTeamTable
          members={[
            {
              name: project.delivery_manager.display_name,
              email: project.delivery_manager.email,
              role: "Delivery Manager",
              isEditable: false,
            },
            ...(project.project_manager
              ? [
                  {
                    name: project.project_manager.display_name,
                    email: project.project_manager.email,
                    role: "Project Manager",
                    isEditable: false,
                  },
                ]
              : []),
            ...(project.technical_manager
              ? [
                  {
                    name: project.technical_manager.display_name,
                    email: project.technical_manager.email,
                    role: "Technical Manager",
                    isEditable: false,
                  },
                ]
              : []),
            ...project.members.map((member) => ({
              id: member.id,
              userId: member.user_id,
              name: member.user_display_name,
              email: member.user_email,
              jobTitle: member.user_job_title,
              role: PROJECT_MEMBER_ROLE_CONFIG[member.role] || member.role,
              billingType: member.allocation_type,
              mainPerson: member.substitute_user_name || undefined,
              startDate: member.start_date,
              endDate: member.end_date,
              isActive: member.is_active,
              isEditable: true,
            })),
          ]}
          onEdit={handleEditMember}
          onDelete={(member) => setDeletingMember(member)}
        />
      </div>

      {/* Member History Section */}
      <ProjectMemberHistory projectId={project.id} />
    </div>
  );
}
