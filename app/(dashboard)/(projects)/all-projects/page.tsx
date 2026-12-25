"use client";

import { useState, useEffect, useRef } from "react";
import { Plus } from "lucide-react";
import { Button, ConfirmDialog } from "@/components";
import {
  ProjectList,
  ProjectFilters,
  CreateProjectForm,
  EditProjectForm,
} from "@/components/projects";
import { useToast } from "@/components/ui/Toast";
import { projectService } from "@/services/projectService";
import type { ProjectListItem, ProjectDetail, ProjectFilters as ProjectFiltersType, ApiErrorResponse } from "@/types";
import { AxiosError } from "axios";

export default function AllProjectsPage() {
  const [projects, setProjects] = useState<ProjectListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<ProjectFiltersType>({
    include_inactive: false,
    include_archived: false,
    search: null,
    status: null,
    priority: null,
  });
  const toast = useToast();
  const hasFetched = useRef(false);
  const prevFiltersRef = useRef<string>("");

  // Form states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectDetail | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectListItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchProjects = async (projectFilters: ProjectFiltersType) => {
    setIsLoading(true);
    try {
      const data = await projectService.getAll(projectFilters);
      setProjects(data);
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to fetch projects";
      toast.error(message);
      setProjects([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const currentFiltersStr = JSON.stringify(filters);

    // Only fetch if: first time OR filters actually changed
    if (!hasFetched.current || prevFiltersRef.current !== currentFiltersStr) {
      hasFetched.current = true;
      prevFiltersRef.current = currentFiltersStr;
      fetchProjects(filters);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const handleFilterChange = (newFilters: ProjectFiltersType) => {
    setFilters(newFilters);
  };

  const handleCreateSuccess = () => {
    fetchProjects(filters);
  };

  const handleEdit = async (project: ProjectListItem) => {
    try {
      const projectDetail = await projectService.getById(project.id);
      setEditingProject(projectDetail);
      setIsEditOpen(true);
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to load project details";
      toast.error(message);
    }
  };

  const handleEditClose = () => {
    setIsEditOpen(false);
    setEditingProject(null);
  };

  const handleEditSuccess = () => {
    fetchProjects(filters);
  };

  const handleDeleteClick = (project: ProjectListItem) => {
    setSelectedProject(project);
    setIsDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedProject) return;

    setIsDeleting(true);
    try {
      await projectService.delete(selectedProject.id);
      toast.success("Project deleted successfully");
      setIsDeleteOpen(false);
      setSelectedProject(null);
      fetchProjects(filters);
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to delete project";
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setIsDeleteOpen(false);
    setSelectedProject(null);
  };

  return (
    <div>
      <ProjectFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        action={
          <Button
            onClick={() => setIsCreateOpen(true)}
            leftIcon={<Plus className="h-3 w-3" />}
          >
            Create Project
          </Button>
        }
      />

      <ProjectList
        projects={projects}
        isLoading={isLoading}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
      />

      {/* Create Project Form */}
      <CreateProjectForm
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={handleCreateSuccess}
      />

      {/* Edit Project Form */}
      <EditProjectForm
        isOpen={isEditOpen}
        project={editingProject}
        onClose={handleEditClose}
        onSuccess={handleEditSuccess}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDelete}
        title="Delete Project"
        message={`Are you sure you want to delete "${selectedProject?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
