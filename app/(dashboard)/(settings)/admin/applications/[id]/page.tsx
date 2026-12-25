"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus, Shield, Users } from "lucide-react";
import { Button, ConfirmDialog } from "@/components";
import { useToast } from "@/components/ui/Toast";
import { ROUTES } from "@/constants";
import { applicationService } from "@/services/applicationService";
import { applicationRoleService } from "@/services/applicationRoleService";
import { applicationUserService } from "@/services/applicationUserService";
import ApplicationRoleList from "@/components/applications/ApplicationRoleList";
import ApplicationUserList from "@/components/applications/ApplicationUserList";
import CreateApplicationRoleForm from "@/components/applications/CreateApplicationRoleForm";
import AssignUserRoleForm from "@/components/applications/AssignUserRoleForm";
import type { Application, ApplicationRole, ApplicationUser, ApiErrorResponse } from "@/types";
import { AxiosError } from "axios";

export default function ApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const applicationId = params.id as string;

  const [application, setApplication] = useState<Application | null>(null);
  const [roles, setRoles] = useState<ApplicationRole[]>([]);
  const [users, setUsers] = useState<ApplicationUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRolesLoading, setIsRolesLoading] = useState(true);
  const [isUsersLoading, setIsUsersLoading] = useState(true);
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [isAssignUserFormOpen, setIsAssignUserFormOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<ApplicationRole | null>(null);
  const [userToEdit, setUserToEdit] = useState<ApplicationUser | null>(null);
  const [userToRemove, setUserToRemove] = useState<ApplicationUser | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRemovingUser, setIsRemovingUser] = useState(false);
  const toast = useToast();
  const hasFetched = useRef(false);

  // Pagination state for users
  const [usersPage, setUsersPage] = useState(1);
  const [usersPageSize, setUsersPageSize] = useState(10);
  const [usersTotalPages, setUsersTotalPages] = useState(1);
  const [usersTotalCount, setUsersTotalCount] = useState(0);

  // Filter state for users
  const [usersSearch, setUsersSearch] = useState("");
  const [usersRoleFilter, setUsersRoleFilter] = useState<string | null>(null);

  const fetchApplication = async () => {
    try {
      setIsLoading(true);
      const data = await applicationService.getById(applicationId);
      setApplication(data);
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to load application";
      toast.error(message);
      router.push(ROUTES.APPLICATIONS.LIST);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      setIsRolesLoading(true);
      const data = await applicationRoleService.getAll(applicationId);
      setRoles(data);
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to load roles";
      toast.error(message);
    } finally {
      setIsRolesLoading(false);
    }
  };

  const fetchUsers = async (
    page: number,
    pageSize: number,
    search?: string,
    roleCode?: string | null
  ) => {
    try {
      setIsUsersLoading(true);
      const response = await applicationUserService.getPaginated(applicationId, {
        page,
        page_size: pageSize,
        search: search || undefined,
        role_code: roleCode || undefined,
      });
      setUsers(response.data || []);
      setUsersTotalPages(response.total_pages);
      setUsersTotalCount(response.total);
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to load users";
      toast.error(message);
      setUsers([]);
    } finally {
      setIsUsersLoading(false);
    }
  };

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    fetchApplication();
    fetchRoles();
    fetchUsers(1, usersPageSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applicationId]);

  const handleUsersPageChange = (page: number) => {
    setUsersPage(page);
    fetchUsers(page, usersPageSize, usersSearch, usersRoleFilter);
  };

  const handleUsersPageSizeChange = (pageSize: number) => {
    setUsersPageSize(pageSize);
    setUsersPage(1);
    fetchUsers(1, pageSize, usersSearch, usersRoleFilter);
  };

  const handleUsersSearch = (search: string) => {
    setUsersSearch(search);
    setUsersPage(1);
    fetchUsers(1, usersPageSize, search, usersRoleFilter);
  };

  const handleUsersRoleFilter = (roleCode: string | null) => {
    setUsersRoleFilter(roleCode);
    setUsersPage(1);
    fetchUsers(1, usersPageSize, usersSearch, roleCode);
  };

  const handleCreateSuccess = () => {
    fetchRoles();
  };

  const handleAssignUserSuccess = () => {
    fetchUsers(usersPage, usersPageSize);
    setUserToEdit(null);
  };

  const handleEditUser = (user: ApplicationUser) => {
    setUserToEdit(user);
    setIsAssignUserFormOpen(true);
  };

  const handleRemoveUser = async () => {
    if (!userToRemove) return;

    setIsRemovingUser(true);
    try {
      await applicationUserService.remove(applicationId, userToRemove.user_id);
      toast.success("User removed from application successfully!");
      setUserToRemove(null);
      fetchUsers(usersPage, usersPageSize);
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to remove user";
      toast.error(message);
    } finally {
      setIsRemovingUser(false);
    }
  };

  const handleDeleteRole = async () => {
    if (!roleToDelete) return;

    setIsDeleting(true);
    try {
      await applicationRoleService.delete(applicationId, roleToDelete.id);
      toast.success("Role deleted successfully!");
      setRoleToDelete(null);
      fetchRoles();
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to delete role";
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!application) {
    return null;
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <Link
          href={ROUTES.APPLICATIONS.LIST}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Applications
        </Link>

        <div className="flex items-center gap-4">
          <div
            className="w-4 h-4 rounded-full"
            style={{ backgroundColor: application.color || "#07439c" }}
          />
          <div>
            <h1 className="text-responsive-lg font-semibold text-gray-900">
              {application.name}
            </h1>
            <p className="text-responsive-xs text-gray-500 mt-1">
              {application.code} • {application.base_url}
            </p>
          </div>
        </div>
      </div>

      {/* Roles Section */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-gray-500" />
            <h2 className="text-responsive-sm font-medium text-gray-900">
              Application Roles
            </h2>
            <span className="text-responsive-xs text-gray-500">
              ({roles.length})
            </span>
          </div>
          <Button size="sm" onClick={() => setIsCreateFormOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />
            Add Role
          </Button>
        </div>

        <ApplicationRoleList
          roles={roles}
          isLoading={isRolesLoading}
          onDelete={setRoleToDelete}
        />
      </div>

      {/* Users Section */}
      <div className="bg-white border border-gray-200 rounded-lg mt-6">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-gray-500" />
            <h2 className="text-responsive-sm font-medium text-gray-900">
              Assigned Users
            </h2>
            <span className="text-responsive-xs text-gray-500">
              ({usersTotalCount})
            </span>
          </div>
          <Button size="sm" onClick={() => setIsAssignUserFormOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />
            Assign User
          </Button>
        </div>

        <ApplicationUserList
          users={users}
          roles={roles}
          isLoading={isUsersLoading}
          onEdit={handleEditUser}
          onDelete={setUserToRemove}
          currentPage={usersPage}
          totalPages={usersTotalPages}
          totalCount={usersTotalCount}
          pageSize={usersPageSize}
          onPageChange={handleUsersPageChange}
          onPageSizeChange={handleUsersPageSizeChange}
          onSearch={handleUsersSearch}
          onRoleFilter={handleUsersRoleFilter}
          searchValue={usersSearch}
          selectedRoleFilter={usersRoleFilter}
        />
      </div>

      {/* Create Role Form */}
      <CreateApplicationRoleForm
        isOpen={isCreateFormOpen}
        onClose={() => setIsCreateFormOpen(false)}
        onSuccess={handleCreateSuccess}
        applicationId={applicationId}
      />

      {/* Assign User Form */}
      <AssignUserRoleForm
        isOpen={isAssignUserFormOpen}
        onClose={() => {
          setIsAssignUserFormOpen(false);
          setUserToEdit(null);
        }}
        onSuccess={handleAssignUserSuccess}
        applicationId={applicationId}
        roles={roles}
        editingUser={userToEdit}
      />

      {/* Delete Role Confirmation */}
      <ConfirmDialog
        isOpen={!!roleToDelete}
        onClose={() => setRoleToDelete(null)}
        onConfirm={handleDeleteRole}
        title="Delete Role"
        message={`Are you sure you want to delete the role "${roleToDelete?.role_name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
        isLoading={isDeleting}
      />

      {/* Remove User Confirmation */}
      <ConfirmDialog
        isOpen={!!userToRemove}
        onClose={() => setUserToRemove(null)}
        onConfirm={handleRemoveUser}
        title="Remove User"
        message={`Are you sure you want to remove "${userToRemove?.user_display_name}" from this application?`}
        confirmText="Remove"
        variant="danger"
        isLoading={isRemovingUser}
      />
    </div>
  );
}
