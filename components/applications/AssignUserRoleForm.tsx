"use client";

import { useState, useEffect, useRef } from "react";
import { Search, ChevronDown } from "lucide-react";
import {
  Sheet,
  SheetHeader,
  SheetContent,
  SheetFooter,
  Button,
} from "@/components";
import { useToast } from "@/components/ui/Toast";
import { applicationUserService } from "@/services/applicationUserService";
import { userService } from "@/services/userService";
import type {
  ApplicationRole,
  ApplicationUser,
  ApiErrorResponse,
  UserListItem,
} from "@/types";
import { AxiosError } from "axios";
import { cn } from "@/lib/utils";

interface AssignUserRoleFormProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onSuccess: () => void;
  readonly applicationId: string;
  readonly roles: ApplicationRole[];
  readonly editingUser?: ApplicationUser | null;
}

export default function AssignUserRoleForm({
  isOpen,
  onClose,
  onSuccess,
  applicationId,
  roles,
  editingUser,
}: AssignUserRoleFormProps) {
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [errors, setErrors] = useState<{ user?: string; role?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  // User dropdown state
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [selectedUserName, setSelectedUserName] = useState("");
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const userSearchInputRef = useRef<HTMLInputElement>(null);

  // Role dropdown state
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const roleDropdownRef = useRef<HTMLDivElement>(null);

  const isEditMode = !!editingUser;

  // Set initial values when editing
  useEffect(() => {
    if (editingUser) {
      setSelectedUserId(editingUser.user_id);
      setSelectedUserName(editingUser.user_display_name);
      // Find the role by role_code if role_id is not available
      const matchingRole = roles.find(r => r.role_code === editingUser.role_code);
      if (matchingRole) {
        setSelectedRoleId(matchingRole.id);
      }
    } else {
      setSelectedUserId("");
      setSelectedUserName("");
      setSelectedRoleId("");
    }
  }, [editingUser, roles]);

  // Fetch users when dropdown opens
  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoadingUsers(true);
      try {
        const data = await userService.getAll({ search: userSearchTerm || undefined });
        setUsers(data);
      } catch (error) {
        console.error("Failed to fetch users:", error);
        setUsers([]);
      } finally {
        setIsLoadingUsers(false);
      }
    };

    if (isUserDropdownOpen) {
      fetchUsers();
    }
  }, [isUserDropdownOpen, userSearchTerm]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setIsUserDropdownOpen(false);
      }
      if (roleDropdownRef.current && !roleDropdownRef.current.contains(event.target as Node)) {
        setIsRoleDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectUser = (user: UserListItem) => {
    setSelectedUserId(user.id);
    setSelectedUserName(user.display_name);
    setIsUserDropdownOpen(false);
    setUserSearchTerm("");
    if (errors.user) {
      setErrors((prev) => ({ ...prev, user: undefined }));
    }
  };

  const handleSelectRole = (role: ApplicationRole) => {
    setSelectedRoleId(role.id);
    setIsRoleDropdownOpen(false);
    if (errors.role) {
      setErrors((prev) => ({ ...prev, role: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: { user?: string; role?: string } = {};

    if (!selectedUserId) {
      newErrors.user = "Please select a user";
    }
    if (!selectedRoleId) {
      newErrors.role = "Please select a role";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      if (isEditMode) {
        await applicationUserService.updateRole(applicationId, selectedUserId, {
          user_id: selectedUserId,
          application_role_id: selectedRoleId,
        });
        toast.success("User role updated successfully!");
      } else {
        await applicationUserService.assign(applicationId, {
          user_id: selectedUserId,
          application_role_id: selectedRoleId,
        });
        toast.success("User assigned successfully!");
      }
      handleClose();
      onSuccess();
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message =
        axiosError.response?.data?.message ||
        (isEditMode ? "Failed to update user role" : "Failed to assign user");
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setSelectedUserId("");
    setSelectedUserName("");
    setSelectedRoleId("");
    setErrors({});
    setUserSearchTerm("");
    setIsUserDropdownOpen(false);
    setIsRoleDropdownOpen(false);
    onClose();
  };

  const selectedRole = roles.find((r) => r.id === selectedRoleId);

  return (
    <Sheet isOpen={isOpen} onClose={handleClose} width={400}>
      <SheetHeader
        title={isEditMode ? "Edit User Role" : "Assign User to Application"}
        onClose={handleClose}
      />

      <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
        <SheetContent>
          <div className="space-y-4">
            {/* User Selection */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">
                User <span className="text-red-500">*</span>
              </label>
              <div ref={userDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => !isEditMode && setIsUserDropdownOpen(!isUserDropdownOpen)}
                  disabled={isEditMode}
                  className={cn(
                    "w-full px-3 py-2 text-left text-xs border rounded-lg bg-white transition-colors",
                    "flex items-center justify-between gap-2",
                    errors.user ? "border-red-300" : "border-gray-300",
                    isEditMode ? "bg-gray-50 cursor-not-allowed" : "cursor-pointer hover:border-gray-400"
                  )}
                >
                  <span className={selectedUserName ? "text-gray-900" : "text-gray-400"}>
                    {selectedUserName || "Select a user..."}
                  </span>
                  {!isEditMode && (
                    <ChevronDown
                      className={cn(
                        "w-4 h-4 text-gray-400 transition-transform",
                        isUserDropdownOpen && "rotate-180"
                      )}
                    />
                  )}
                </button>

                {isUserDropdownOpen && (
                  <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-hidden">
                    <div className="p-2 border-b border-gray-200">
                      <div className="relative">
                        <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          ref={userSearchInputRef}
                          type="text"
                          value={userSearchTerm}
                          onChange={(e) => setUserSearchTerm(e.target.value)}
                          placeholder="Search by name or email..."
                          className="w-full pl-8 pr-3 py-1.5 text-xs border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                          autoFocus
                        />
                      </div>
                    </div>

                    <div className="max-h-48 overflow-y-auto">
                      {isLoadingUsers ? (
                        <div className="px-3 py-2 text-xs text-gray-500 text-center">
                          Loading...
                        </div>
                      ) : users.length === 0 ? (
                        <div className="px-3 py-2 text-xs text-gray-500 text-center">
                          No users found
                        </div>
                      ) : (
                        users.map((user) => (
                          <button
                            key={user.id}
                            type="button"
                            onClick={() => handleSelectUser(user)}
                            className={cn(
                              "w-full px-3 py-2 text-left text-xs transition-colors hover:bg-gray-50",
                              selectedUserId === user.id && "bg-blue-50"
                            )}
                          >
                            <p className="font-medium text-gray-900 truncate">
                              {user.display_name}
                            </p>
                            <p className="text-gray-500 truncate">{user.email}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
              {errors.user && (
                <p className="mt-1 text-xs text-red-600">{errors.user}</p>
              )}
            </div>

            {/* Role Selection */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">
                Role <span className="text-red-500">*</span>
              </label>
              <div ref={roleDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                  className={cn(
                    "w-full px-3 py-2 text-left text-xs border rounded-lg bg-white transition-colors cursor-pointer",
                    "flex items-center justify-between gap-2",
                    errors.role ? "border-red-300" : "border-gray-300",
                    "hover:border-gray-400"
                  )}
                >
                  <span className={selectedRole ? "text-gray-900" : "text-gray-400"}>
                    {selectedRole ? selectedRole.role_name : "Select a role..."}
                  </span>
                  <ChevronDown
                    className={cn(
                      "w-4 h-4 text-gray-400 transition-transform",
                      isRoleDropdownOpen && "rotate-180"
                    )}
                  />
                </button>

                {isRoleDropdownOpen && (
                  <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                    {roles.length === 0 ? (
                      <div className="px-3 py-2 text-xs text-gray-500 text-center">
                        No roles available. Create roles first.
                      </div>
                    ) : (
                      roles.map((role) => (
                        <button
                          key={role.id}
                          type="button"
                          onClick={() => handleSelectRole(role)}
                          className={cn(
                            "w-full px-3 py-2 text-left text-xs transition-colors hover:bg-gray-50",
                            selectedRoleId === role.id && "bg-blue-50"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <p className="font-medium text-gray-900">
                              {role.role_name}
                            </p>
                            {role.is_default && (
                              <span className="px-1.5 py-0.5 text-xs bg-blue-100 text-blue-700 rounded">
                                Default
                              </span>
                            )}
                          </div>
                          <code className="text-gray-500 font-mono">
                            {role.role_code}
                          </code>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
              {errors.role && (
                <p className="mt-1 text-xs text-red-600">{errors.role}</p>
              )}
            </div>
          </div>
        </SheetContent>

        <SheetFooter>
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {isSubmitting
              ? isEditMode
                ? "Updating..."
                : "Assigning..."
              : isEditMode
              ? "Update Role"
              : "Assign User"}
          </Button>
        </SheetFooter>
      </form>
    </Sheet>
  );
}
