"use client";

import { useState, useEffect, useRef } from "react";
import { Plus, Trash2 } from "lucide-react";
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
  AddProjectMemberFormData,
  ApiErrorResponse,
  ProjectDetail,
} from "@/types";
import { AxiosError } from "axios";

interface AddProjectMemberFormProps {
  readonly isOpen: boolean;
  readonly projectId: string;
  readonly onClose: () => void;
  readonly onSuccess: (updatedProject: ProjectDetail) => void;
}

const createEmptyMember = (): AddProjectMemberFormData => ({
  user_id: "",
  role: "project_member",
  allocation_type: "billable",
  substitute_user_id: "",
});

interface MemberErrors {
  user_id?: string;
  role?: string;
  allocation_type?: string;
  substitute_user_id?: string;
}

export default function AddProjectMemberForm({
  isOpen,
  projectId,
  onClose,
  onSuccess,
}: AddProjectMemberFormProps) {
  const [members, setMembers] = useState<AddProjectMemberFormData[]>([createEmptyMember()]);
  const [errors, setErrors] = useState<MemberErrors[]>([{}]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  const [userOptions, setUserOptions] = useState<SelectOption[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);

  const hasFetchedDropdowns = useRef(false);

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
    const newErrors: MemberErrors[] = members.map((member) => {
      const memberErrors: MemberErrors = {};

      if (!member.user_id) {
        memberErrors.user_id = "Please select a member";
      }

      if (!member.role) {
        memberErrors.role = "Please select a role";
      }

      if (!member.allocation_type) {
        memberErrors.allocation_type = "Please select an allocation type";
      }

      if (member.allocation_type === "contract_buffer" && !member.substitute_user_id) {
        memberErrors.substitute_user_id = "Please select a substitute person";
      }

      return memberErrors;
    });

    setErrors(newErrors);
    return newErrors.every((e) => Object.keys(e).length === 0);
  };

  const handleMemberChange = (
    index: number,
    field: keyof AddProjectMemberFormData,
    value: string
  ) => {
    setMembers((prev) => {
      const updated = [...prev];
      if (field === "role") {
        updated[index] = { ...updated[index], [field]: value as ProjectMemberRole };
      } else if (field === "allocation_type") {
        const newAllocationType = value as MemberAllocationType;
        updated[index] = {
          ...updated[index],
          allocation_type: newAllocationType,
          substitute_user_id: newAllocationType !== "contract_buffer" ? "" : updated[index].substitute_user_id,
        };
      } else {
        updated[index] = { ...updated[index], [field]: value };
      }
      return updated;
    });

    if (errors[index]?.[field]) {
      setErrors((prev) => {
        const updated = [...prev];
        updated[index] = { ...updated[index], [field]: undefined };
        return updated;
      });
    }
  };

  const handleAddMember = () => {
    setMembers((prev) => [...prev, createEmptyMember()]);
    setErrors((prev) => [...prev, {}]);
  };

  const handleRemoveMember = (index: number) => {
    if (members.length === 1) return;
    setMembers((prev) => prev.filter((_, i) => i !== index));
    setErrors((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      await projectService.addMembers(projectId, {
        members: members.map((member) => ({
          user_id: member.user_id,
          role: member.role,
          allocation_type: member.allocation_type,
          ...(member.allocation_type === "contract_buffer" && {
            substitute_user_id: member.substitute_user_id,
          }),
        })),
      });

      const updatedProject = await projectService.getById(projectId);

      toast.success(members.length > 1 ? "Members added successfully" : "Member added successfully");
      setMembers([createEmptyMember()]);
      setErrors([{}]);
      onSuccess(updatedProject);
      onClose();
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message =
        axiosError.response?.data?.message || "Failed to add members. Please try again.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setMembers([createEmptyMember()]);
    setErrors([{}]);
    onClose();
  };

  const getSubstituteOptions = (currentUserId: string) => {
    return userOptions.filter((option) => option.value !== currentUserId);
  };

  const getAvailableUserOptions = (currentIndex: number) => {
    const selectedUserIds = members
      .filter((_, i) => i !== currentIndex)
      .map((m) => m.user_id)
      .filter(Boolean);
    return userOptions.filter((option) => !selectedUserIds.includes(option.value));
  };

  return (
    <Sheet isOpen={isOpen} onClose={handleClose} width={500}>
      <SheetHeader title="Add Project Members" onClose={handleClose} />

      <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
        <SheetContent>
          <div className="space-y-6">
            {members.map((member, index) => (
              <div
                key={index}
                className="relative p-4 border border-gray-200 rounded-lg bg-gray-50/50"
              >
                {members.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveMember(index)}
                    className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                    title="Remove member"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}

                <div className="space-y-3">
                  <SearchableSelect
                    label="Member"
                    options={getAvailableUserOptions(index)}
                    value={member.user_id}
                    onChange={(value) => handleMemberChange(index, "user_id", value)}
                    placeholder="Select member..."
                    searchPlaceholder="Search users..."
                    error={errors[index]?.user_id}
                    isLoading={isLoadingUsers}
                    emptyMessage="No users available"
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Role
                      </label>
                      <Dropdown
                        options={PROJECT_MEMBER_ROLE_OPTIONS}
                        value={member.role}
                        onChange={(value) => handleMemberChange(index, "role", value)}
                        triggerClassName="w-full"
                      />
                      {errors[index]?.role && (
                        <p className="mt-1 text-xs text-red-500">{errors[index].role}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Allocation Type
                      </label>
                      <Dropdown
                        options={MEMBER_ALLOCATION_TYPE_OPTIONS}
                        value={member.allocation_type}
                        onChange={(value) => handleMemberChange(index, "allocation_type", value)}
                        triggerClassName="w-full"
                      />
                      {errors[index]?.allocation_type && (
                        <p className="mt-1 text-xs text-red-500">{errors[index].allocation_type}</p>
                      )}
                    </div>
                  </div>

                  {member.allocation_type === "contract_buffer" && (
                    <SearchableSelect
                      label="Substitute Person"
                      options={getSubstituteOptions(member.user_id)}
                      value={member.substitute_user_id}
                      onChange={(value) => handleMemberChange(index, "substitute_user_id", value)}
                      placeholder="Select substitute..."
                      searchPlaceholder="Search users..."
                      error={errors[index]?.substitute_user_id}
                      isLoading={isLoadingUsers}
                      emptyMessage="No users available"
                    />
                  )}
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={handleAddMember}
              className="flex items-center justify-center gap-2 w-full py-2 px-4 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-600 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50/50 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Another Member
            </button>
          </div>
        </SheetContent>

        <SheetFooter>
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {isSubmitting ? "Adding..." : `Add ${members.length > 1 ? `${members.length} Members` : "Member"}`}
          </Button>
        </SheetFooter>
      </form>
    </Sheet>
  );
}
