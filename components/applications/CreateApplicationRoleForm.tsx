"use client";

import { useState, useRef } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  Sheet,
  SheetHeader,
  SheetContent,
  SheetFooter,
  Input,
  Textarea,
  Button,
} from "@/components";
import { useToast } from "@/components/ui/Toast";
import { applicationRoleService } from "@/services/applicationRoleService";
import type {
  CreateApplicationRoleFormData,
  ApiErrorResponse,
} from "@/types";
import { AxiosError } from "axios";
import { cn } from "@/lib/utils";

interface CreateApplicationRoleFormProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onSuccess: () => void;
  readonly applicationId: string;
}

interface RoleEntry extends CreateApplicationRoleFormData {
  id: string;
}

interface RoleErrors {
  role_name?: string;
  role_code?: string;
}

const createEmptyRole = (): RoleEntry => ({
  id: crypto.randomUUID(),
  role_name: "",
  role_code: "",
  description: "",
  is_default: false,
});

// Format role name to Title Case (e.g., "super admin" -> "Super Admin")
const formatRoleName = (value: string): string => {
  return value
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

// Format role code to UPPER_SNAKE_CASE (e.g., "super admin" -> "SUPER_ADMIN")
const formatRoleCode = (value: string): string => {
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9\s_]/g, "")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_");
};

export default function CreateApplicationRoleForm({
  isOpen,
  onClose,
  onSuccess,
  applicationId,
}: CreateApplicationRoleFormProps) {
  const [roles, setRoles] = useState<RoleEntry[]>([createEmptyRole()]);
  const [errors, setErrors] = useState<Record<string, RoleErrors>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();
  const roleRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const validateRoles = (): boolean => {
    const newErrors: Record<string, RoleErrors> = {};
    let isValid = true;

    roles.forEach((role) => {
      const roleErrors: RoleErrors = {};

      if (!role.role_name.trim()) {
        roleErrors.role_name = "Role name is required";
        isValid = false;
      } else if (role.role_name.length < 2) {
        roleErrors.role_name = "Name must be at least 2 characters";
        isValid = false;
      } else if (role.role_name.length > 50) {
        roleErrors.role_name = "Name must be less than 50 characters";
        isValid = false;
      }

      if (!role.role_code.trim()) {
        roleErrors.role_code = "Role code is required";
        isValid = false;
      } else if (role.role_code.length < 2) {
        roleErrors.role_code = "Code must be at least 2 characters";
        isValid = false;
      } else if (role.role_code.length > 30) {
        roleErrors.role_code = "Code must be less than 30 characters";
        isValid = false;
      } else if (!/^[A-Z][A-Z0-9_]*$/.test(role.role_code)) {
        roleErrors.role_code = "Must start with letter, use A-Z, 0-9, _";
        isValid = false;
      }

      if (Object.keys(roleErrors).length > 0) {
        newErrors[role.id] = roleErrors;
      }
    });

    // Check for duplicate role codes
    const codes = roles.map((r) => r.role_code.trim().toUpperCase());
    const duplicates = codes.filter((code, index) => code && codes.indexOf(code) !== index);
    if (duplicates.length > 0) {
      roles.forEach((role) => {
        if (duplicates.includes(role.role_code.trim().toUpperCase())) {
          newErrors[role.id] = {
            ...newErrors[role.id],
            role_code: "Duplicate role code",
          };
          isValid = false;
        }
      });
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleRoleChange = (
    roleId: string,
    field: keyof CreateApplicationRoleFormData,
    value: string | boolean
  ) => {
    setRoles((prev) =>
      prev.map((role) => {
        if (role.id !== roleId) return role;

        if (field === "role_code" && typeof value === "string") {
          return { ...role, [field]: formatRoleCode(value) };
        }
        return { ...role, [field]: value };
      })
    );

    // Clear error for this field
    if (errors[roleId]?.[field as keyof RoleErrors]) {
      setErrors((prev) => ({
        ...prev,
        [roleId]: { ...prev[roleId], [field]: undefined },
      }));
    }
  };

  const addRole = () => {
    const newRole = createEmptyRole();
    setRoles((prev) => [...prev, newRole]);

    // Scroll to the new role after it's rendered
    setTimeout(() => {
      const newRoleElement = roleRefs.current.get(newRole.id);
      newRoleElement?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 100);
  };

  const removeRole = (roleId: string) => {
    if (roles.length === 1) return;
    setRoles((prev) => prev.filter((role) => role.id !== roleId));
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[roleId];
      return newErrors;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateRoles()) return;

    setIsSubmitting(true);

    try {
      const payload = roles.map((role) => ({
        role_name: formatRoleName(role.role_name.trim()),
        role_code: formatRoleCode(role.role_code.trim()),
        description: role.description.trim() || undefined,
        is_default: role.is_default,
      }));

      // Send single object if only one role, array if multiple
      await applicationRoleService.create(
        applicationId,
        payload.length === 1 ? payload[0] : payload
      );

      const message = roles.length === 1
        ? "Role created successfully!"
        : `${roles.length} roles created successfully!`;
      toast.success(message);
      handleClose();
      onSuccess();
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message =
        axiosError.response?.data?.message || "Failed to create role(s). Please try again.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setRoles([createEmptyRole()]);
    setErrors({});
    roleRefs.current.clear();
    onClose();
  };

  return (
    <Sheet isOpen={isOpen} onClose={handleClose} width={480}>
      <SheetHeader
        title={roles.length === 1 ? "Create New Role" : `Create ${roles.length} Roles`}
        onClose={handleClose}
      />

      <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
        <SheetContent>
          <div className="space-y-4">
            {roles.map((role, index) => (
              <div
                key={role.id}
                ref={(el) => {
                  if (el) roleRefs.current.set(role.id, el);
                  else roleRefs.current.delete(role.id);
                }}
                className={cn(
                  "p-4 border rounded-lg",
                  errors[role.id] ? "border-red-200 bg-red-50/30" : "border-gray-200"
                )}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-gray-500">
                    Role {index + 1}
                  </span>
                  {roles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRole(role.id)}
                      className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors cursor-pointer"
                      title="Remove role"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      id={`role_name_${role.id}`}
                      name="role_name"
                      label="Role Name"
                      value={role.role_name}
                      onChange={(e) => handleRoleChange(role.id, "role_name", e.target.value)}
                      placeholder="e.g., Admin"
                      error={errors[role.id]?.role_name}
                      required
                    />

                    <Input
                      id={`role_code_${role.id}`}
                      name="role_code"
                      label="Role Code"
                      value={role.role_code}
                      onChange={(e) => handleRoleChange(role.id, "role_code", e.target.value)}
                      placeholder="e.g., ADMIN"
                      error={errors[role.id]?.role_code}
                      className="uppercase"
                      required
                    />
                  </div>

                  <Textarea
                    id={`description_${role.id}`}
                    name="description"
                    label="Description"
                    value={role.description}
                    onChange={(e) => handleRoleChange(role.id, "description", e.target.value)}
                    placeholder="Brief description of the role..."
                    rows={2}
                    optional
                  />

                  <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
                    <input
                      type="checkbox"
                      name="is_default"
                      checked={role.is_default}
                      onChange={(e) => handleRoleChange(role.id, "is_default", e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    Set as default role
                  </label>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addRole}
              className="w-full py-2 px-4 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50/50 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Another Role
            </button>
          </div>
        </SheetContent>

        <SheetFooter>
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {isSubmitting
              ? "Creating..."
              : roles.length === 1
              ? "Create Role"
              : `Create ${roles.length} Roles`}
          </Button>
        </SheetFooter>
      </form>
    </Sheet>
  );
}
