"use client";

import { useState, useEffect, useRef } from "react";
import {
  Sheet,
  SheetHeader,
  SheetContent,
  SheetFooter,
  Button,
  Dropdown,
} from "@/components";
import SearchableSelect, { SelectOption } from "@/components/ui/SearchableSelect";
import { useToast } from "@/components/ui/Toast";
import { projectService } from "@/services/projectService";
import { userService } from "@/services/userService";
import {
  MEMBER_ALLOCATION_TYPE_OPTIONS,
  PROJECT_MEMBER_ROLE_OPTIONS,
} from "@/constants";
import type {
  MemberAllocationType,
  ProjectMemberRole,
  UpdateProjectMemberFormData,
  UpdateProjectMemberFormErrors,
  ApiErrorResponse,
  ProjectDetail,
  ProjectMember,
} from "@/types";
import { AxiosError } from "axios";

interface EditProjectMemberFormProps {
  readonly isOpen: boolean;
  readonly projectId: string;
  readonly member: ProjectMember | null;
  readonly onClose: () => void;
  readonly onSuccess: (updatedProject: ProjectDetail) => void;
}

export default function EditProjectMemberForm({
  isOpen,
  projectId,
  member,
  onClose,
  onSuccess,
}: EditProjectMemberFormProps) {
  const [formData, setFormData] = useState<UpdateProjectMemberFormData>({
    role: "project_member",
    allocation_type: "billable",
    substitute_user_id: "",
  });
  const [errors, setErrors] = useState<UpdateProjectMemberFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  const [userOptions, setUserOptions] = useState<SelectOption[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);

  const hasFetchedDropdowns = useRef(false);

  useEffect(() => {
    if (member) {
      setFormData({
        role: member.role as ProjectMemberRole,
        allocation_type: member.allocation_type,
        substitute_user_id: member.substitute_user_id || "",
      });
    }
  }, [member]);

  useEffect(() => {
    if (!isOpen || hasFetchedDropdowns.current) return;
    hasFetchedDropdowns.current = true;

    const fetchUsers = async () => {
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

    fetchUsers();
  }, [isOpen, toast]);

  useEffect(() => {
    if (!isOpen) {
      hasFetchedDropdowns.current = false;
    }
  }, [isOpen]);

  const validateForm = (): boolean => {
    const newErrors: UpdateProjectMemberFormErrors = {};

    if (!formData.role) {
      newErrors.role = "Please select a role";
    }

    if (!formData.allocation_type) {
      newErrors.allocation_type = "Please select an allocation type";
    }

    if (formData.allocation_type === "contract_buffer" && !formData.substitute_user_id) {
      newErrors.substitute_user_id = "Please select a substitute person";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSelectChange = (field: keyof UpdateProjectMemberFormData, value: string) => {
    if (field === "role") {
      setFormData((prev) => ({ ...prev, [field]: value as ProjectMemberRole }));
    } else if (field === "allocation_type") {
      const newAllocationType = value as MemberAllocationType;
      setFormData((prev) => ({
        ...prev,
        allocation_type: newAllocationType,
        substitute_user_id: newAllocationType !== "contract_buffer" ? "" : prev.substitute_user_id,
      }));
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm() || !member) return;

    setIsSubmitting(true);

    try {
      await projectService.updateMember(projectId, member.user_id, {
        role: formData.role,
        allocation_type: formData.allocation_type,
        ...(formData.allocation_type === "contract_buffer" && {
          substitute_user_id: formData.substitute_user_id,
        }),
      });

      const updatedProject = await projectService.getById(projectId);

      toast.success("Member updated successfully");
      setErrors({});
      onSuccess(updatedProject);
      onClose();
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message =
        axiosError.response?.data?.message || "Failed to update member. Please try again.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setErrors({});
    onClose();
  };

  const substituteOptions = userOptions.filter(
    (option) => option.value !== member?.user_id
  );

  return (
    <Sheet isOpen={isOpen} onClose={handleClose} width={400}>
      <SheetHeader
        title="Edit Project Member"
        description={member?.user_display_name}
        onClose={handleClose}
      />

      <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
        <SheetContent>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Role
              </label>
              <Dropdown
                options={PROJECT_MEMBER_ROLE_OPTIONS}
                value={formData.role}
                onChange={(value) => handleSelectChange("role", value)}
                triggerClassName="w-full"
              />
              {errors.role && (
                <p className="mt-1 text-xs text-red-500">{errors.role}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Allocation Type
              </label>
              <Dropdown
                options={MEMBER_ALLOCATION_TYPE_OPTIONS}
                value={formData.allocation_type}
                onChange={(value) => handleSelectChange("allocation_type", value)}
                triggerClassName="w-full"
              />
              {errors.allocation_type && (
                <p className="mt-1 text-xs text-red-500">{errors.allocation_type}</p>
              )}
            </div>

            {formData.allocation_type === "contract_buffer" && (
              <SearchableSelect
                label="Substitute Person"
                options={substituteOptions}
                value={formData.substitute_user_id}
                onChange={(value) => handleSelectChange("substitute_user_id", value)}
                placeholder="Select substitute..."
                searchPlaceholder="Search users..."
                error={errors.substitute_user_id}
                isLoading={isLoadingUsers}
                emptyMessage="No users available"
              />
            )}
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
