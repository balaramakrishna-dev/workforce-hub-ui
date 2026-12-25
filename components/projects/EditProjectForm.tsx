"use client";

import { useState, useEffect, useRef } from "react";
import {
  Sheet,
  SheetHeader,
  SheetContent,
  SheetFooter,
  Input,
  Textarea,
  Button,
  Dropdown,
} from "@/components";
import SearchableSelect, { SelectOption } from "@/components/ui/SearchableSelect";
import { useToast } from "@/components/ui/Toast";
import { projectService } from "@/services/projectService";
import { clientService } from "@/services/clientService";
import { userService } from "@/services/userService";
import {
  PROJECT_STATUS_OPTIONS,
  PROJECT_PRIORITY_OPTIONS,
  BILLING_TYPE_OPTIONS,
} from "@/types";
import type {
  ProjectDetail,
  EditProjectFormData,
  EditProjectFormErrors,
  ProjectStatus,
  ProjectPriority,
  BillingType,
  ApiErrorResponse,
} from "@/types";
import { AxiosError } from "axios";
import { PROJECT_CODE_PREFIX } from "@/constants";

interface EditProjectFormProps {
  readonly isOpen: boolean;
  readonly project: ProjectDetail | null;
  readonly onClose: () => void;
  readonly onSuccess: (updatedProject: ProjectDetail) => void;
}

function getInitialFormData(project: ProjectDetail | null): EditProjectFormData {
  if (!project) {
    return {
      name: "",
      code: "",
      description: "",
      client_id: "",
      delivery_manager_id: "",
      project_manager_id: "",
      technical_manager_id: "",
      status: "active",
      priority: "medium",
      billing_type: "billable",
      start_date: "",
      end_date: "",
      is_active: true,
    };
  }

  return {
    name: project.name,
    code: project.code,
    description: project.description || "",
    client_id: project.client_id || "",
    delivery_manager_id: project.delivery_manager_id,
    project_manager_id: project.project_manager_id || "",
    technical_manager_id: project.technical_manager_id || "",
    status: project.status,
    priority: project.priority,
    billing_type: project.billing_type,
    start_date: project.start_date || "",
    end_date: project.end_date || "",
    is_active: project.is_active,
  };
}

export default function EditProjectForm({
  isOpen,
  project,
  onClose,
  onSuccess,
}: EditProjectFormProps) {
  const [formData, setFormData] = useState<EditProjectFormData>(getInitialFormData(project));
  const [errors, setErrors] = useState<EditProjectFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  // Dropdown options
  const [clientOptions, setClientOptions] = useState<SelectOption[]>([]);
  const [userOptions, setUserOptions] = useState<SelectOption[]>([]);
  const [isLoadingClients, setIsLoadingClients] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);

  const hasFetchedDropdowns = useRef(false);

  // Update form data when project changes
  useEffect(() => {
    if (project) {
      setFormData(getInitialFormData(project));
    }
  }, [project]);

  // Fetch dropdown data when form opens
  useEffect(() => {
    if (!isOpen || hasFetchedDropdowns.current) return;
    hasFetchedDropdowns.current = true;

    const fetchDropdowns = async () => {
      // Fetch clients
      setIsLoadingClients(true);
      try {
        const clients = await clientService.getDropdown();
        setClientOptions(
          clients.map((c) => ({
            value: c.id,
            label: c.name,
            subLabel: c.location,
          }))
        );
      } catch {
        toast.error("Failed to load clients");
      } finally {
        setIsLoadingClients(false);
      }

      // Fetch users
      setIsLoadingUsers(true);
      try {
        const users = await userService.getAll();
        setUserOptions(
          users
            .filter((u) => u.is_active)
            .map((u) => ({
              value: u.id,
              label: u.display_name,
              subLabel: u.email,
            }))
        );
      } catch {
        toast.error("Failed to load users");
      } finally {
        setIsLoadingUsers(false);
      }
    };

    fetchDropdowns();
  }, [isOpen, toast]);

  // Reset fetch flag when form closes
  useEffect(() => {
    if (!isOpen) {
      hasFetchedDropdowns.current = false;
    }
  }, [isOpen]);

  const validateForm = (): boolean => {
    const newErrors: EditProjectFormErrors = {};

    // Required: name
    if (!formData.name.trim()) {
      newErrors.name = "Project name is required";
    } else if (formData.name.length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    } else if (formData.name.length > 100) {
      newErrors.name = "Name must be less than 100 characters";
    }

    // Required: code
    if (!formData.code.trim()) {
      newErrors.code = "Project code is required";
    } else if (formData.code.length > 20) {
      newErrors.code = "Code must be less than 20 characters";
    }

    // Optional: description
    if (formData.description && formData.description.length > 500) {
      newErrors.description = "Description must be less than 500 characters";
    }

    // Required: delivery_manager_id
    if (!formData.delivery_manager_id) {
      newErrors.delivery_manager_id = "Delivery manager is required";
    }

    // Optional: date validation
    if (formData.start_date && formData.end_date) {
      const startDate = new Date(formData.start_date);
      const endDate = new Date(formData.end_date);
      if (endDate < startDate) {
        newErrors.end_date = "End date must be after start date";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name as keyof EditProjectFormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSelectChange = (field: keyof EditProjectFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (errors[field as keyof EditProjectFormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm() || !project) return;

    setIsSubmitting(true);

    try {
      const updatedProject = await projectService.update(project.id, {
        name: formData.name.trim(),
        code: formData.code.trim().toUpperCase(),
        description: formData.description.trim() || undefined,
        client_id: formData.client_id || null,
        delivery_manager_id: formData.delivery_manager_id,
        project_manager_id: formData.project_manager_id || null,
        technical_manager_id: formData.technical_manager_id || null,
        status: formData.status as ProjectStatus,
        priority: formData.priority as ProjectPriority,
        billing_type: formData.billing_type as BillingType,
        start_date: formData.start_date || null,
        end_date: formData.end_date || null,
        is_active: formData.is_active,
      });

      toast.success("Project updated successfully");
      onSuccess(updatedProject);
      onClose();
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message =
        axiosError.response?.data?.message || "Failed to update project. Please try again.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData(getInitialFormData(project));
    setErrors({});
    onClose();
  };

  return (
    <Sheet isOpen={isOpen} onClose={handleClose} width={450}>
      <SheetHeader title="Edit Project" onClose={handleClose} />

      <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
        <SheetContent>
          <div className="space-y-4">
            {/* Project Name */}
            <Input
              id="name"
              name="name"
              label="Project Name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Website Redesign"
              error={errors.name}
              required
            />

            {/* Project Code */}
            <Input
              id="code"
              name="code"
              label="Project Code"
              value={formData.code}
              onChange={handleChange}
              placeholder={`e.g., ${PROJECT_CODE_PREFIX}-WR-001`}
              error={errors.code}
              required
            />

            {/* Description */}
            <Textarea
              id="description"
              name="description"
              label="Description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Brief description of the project..."
              rows={3}
              error={errors.description}
              optional
            />

            {/* Client */}
            <SearchableSelect
              label="Client"
              options={clientOptions}
              value={formData.client_id}
              onChange={(value) => handleSelectChange("client_id", value)}
              placeholder="Select client..."
              searchPlaceholder="Search clients..."
              error={errors.client_id}
              isLoading={isLoadingClients}
              emptyMessage="No clients available"
              optional
            />

            {/* Delivery Manager */}
            <SearchableSelect
              label="Delivery Manager"
              options={userOptions}
              value={formData.delivery_manager_id}
              onChange={(value) => handleSelectChange("delivery_manager_id", value)}
              placeholder="Select delivery manager..."
              searchPlaceholder="Search users..."
              error={errors.delivery_manager_id}
              isLoading={isLoadingUsers}
              emptyMessage="No users available"
            />

            {/* Project Manager */}
            <SearchableSelect
              label="Project Manager"
              options={userOptions}
              value={formData.project_manager_id}
              onChange={(value) => handleSelectChange("project_manager_id", value)}
              placeholder="Select project manager..."
              searchPlaceholder="Search users..."
              error={errors.project_manager_id}
              isLoading={isLoadingUsers}
              emptyMessage="No users available"
              optional
            />

            {/* Technical Manager */}
            <SearchableSelect
              label="Technical Manager"
              options={userOptions}
              value={formData.technical_manager_id}
              onChange={(value) => handleSelectChange("technical_manager_id", value)}
              placeholder="Select technical manager..."
              searchPlaceholder="Search users..."
              error={errors.technical_manager_id}
              isLoading={isLoadingUsers}
              emptyMessage="No users available"
              optional
            />

            {/* Status and Priority */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Status
                </label>
                <Dropdown
                  options={PROJECT_STATUS_OPTIONS}
                  value={formData.status}
                  onChange={(value) => handleSelectChange("status", value)}
                  triggerClassName="w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Priority
                </label>
                <Dropdown
                  options={PROJECT_PRIORITY_OPTIONS}
                  value={formData.priority}
                  onChange={(value) => handleSelectChange("priority", value)}
                  triggerClassName="w-full"
                />
              </div>
            </div>

            {/* Billing Type */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Billing Type
              </label>
              <Dropdown
                options={BILLING_TYPE_OPTIONS}
                value={formData.billing_type}
                onChange={(value) => handleSelectChange("billing_type", value)}
                triggerClassName="w-full"
              />
            </div>

            {/* Start and End Date */}
            <div className="grid grid-cols-2 gap-4">
              <Input
                id="start_date"
                name="start_date"
                type="date"
                label="Start Date"
                value={formData.start_date}
                onChange={handleChange}
                error={errors.start_date}
                optional
              />
              <Input
                id="end_date"
                name="end_date"
                type="date"
                label="End Date"
                value={formData.end_date}
                onChange={handleChange}
                error={errors.end_date}
                optional
              />
            </div>

            {/* Active Status */}
            <div className="flex items-center gap-3 py-2">
              <input
                type="checkbox"
                id="is_active"
                checked={formData.is_active}
                onChange={(e) => setFormData((prev) => ({ ...prev, is_active: e.target.checked }))}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="is_active" className="text-sm text-gray-700">
                Project is active
              </label>
            </div>
          </div>
        </SheetContent>

        <SheetFooter>
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </SheetFooter>
      </form>
    </Sheet>
  );
}
