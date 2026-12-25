"use client";

import { useState, useEffect, useCallback } from "react";
import { RefreshCw } from "lucide-react";
import { UserList, UserFilters, ConfirmDialog, ChangeRoleDialog, Button } from "@/components";
import { useToast } from "@/components/ui/Toast";
import { userService, type UserFilters as UserFiltersType, type PaginatedUserFilters } from "@/services/userService";
import type { UserListItem, UserRole, ApiErrorResponse, PaginatedUsersResponse } from "@/types";
import { AxiosError } from "axios";
import api from "@/services/api";
import { API_CONFIG } from "@/constants";

const DEFAULT_PAGE_SIZE = 10;

export default function UserManagementPage() {
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<UserFiltersType>({
    include_inactive: false,
    role: null,
    search: null,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [paginationData, setPaginationData] = useState<Omit<PaginatedUsersResponse, "users"> | null>(null);
  const toast = useToast();

  // Dialog states
  const [selectedUser, setSelectedUser] = useState<UserListItem | null>(null);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const fetchUsers = useCallback(async (paginatedFilters: PaginatedUserFilters) => {
    setIsLoading(true);
    try {
      const data = await userService.getPaginated(paginatedFilters);
      setUsers(data.users);
      setPaginationData({
        page: data.page,
        page_size: data.page_size,
        total_count: data.total_count,
        total_pages: data.total_pages,
        has_next: data.has_next,
        has_previous: data.has_previous,
      });
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to fetch users";
      toast.error(message);
      setUsers([]);
      setPaginationData(null);
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchUsers({ ...filters, page: currentPage, page_size: pageSize });
  }, [fetchUsers, filters, currentPage, pageSize]);

  const handleFilterChange = (newFilters: UserFiltersType) => {
    setFilters(newFilters);
    setCurrentPage(1); // Reset to first page when filters change
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when page size changes
  };

  const handleSyncEmployees = async () => {
    setIsSyncing(true);
    try {
      await api.post(API_CONFIG.ENDPOINTS.ORGANIZATION.SYNC);
      toast.success("Employee data synced successfully");
      // Refresh the user list after successful sync
      fetchUsers({ ...filters, page: currentPage, page_size: pageSize });
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to sync employee data";
      toast.error(message);
    } finally {
      setIsSyncing(false);
    }
  };

  // Role change handlers
  const handleChangeRoleClick = (user: UserListItem) => {
    setSelectedUser(user);
    setIsRoleDialogOpen(true);
  };

  const handleRoleChange = async (newRole: UserRole) => {
    if (!selectedUser) return;

    setIsProcessing(true);
    try {
      await userService.changeRole(selectedUser.id, newRole);
      toast.success("User role updated successfully");
      setIsRoleDialogOpen(false);
      setSelectedUser(null);
      fetchUsers(filters);
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to update user role";
      toast.error(message);
    } finally {
      setIsProcessing(false);
    }
  };

  // Status toggle handlers
  const handleToggleStatusClick = (user: UserListItem) => {
    setSelectedUser(user);
    setIsStatusDialogOpen(true);
  };

  const handleStatusChange = async () => {
    if (!selectedUser) return;

    setIsProcessing(true);
    try {
      await userService.changeStatus(selectedUser.id, !selectedUser.is_active);
      toast.success(`User ${selectedUser.is_active ? "deactivated" : "activated"} successfully`);
      setIsStatusDialogOpen(false);
      setSelectedUser(null);
      fetchUsers(filters);
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to update user status";
      toast.error(message);
    } finally {
      setIsProcessing(false);
    }
  };

  // Delete handlers
  const handleDeleteClick = (user: UserListItem) => {
    setSelectedUser(user);
    setIsDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedUser) return;

    setIsProcessing(true);
    try {
      await userService.delete(selectedUser.id);
      toast.success("User deleted successfully");
      setIsDeleteDialogOpen(false);
      setSelectedUser(null);
      fetchUsers(filters);
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to delete user";
      toast.error(message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDialogClose = () => {
    if (!isProcessing) {
      setIsRoleDialogOpen(false);
      setIsStatusDialogOpen(false);
      setIsDeleteDialogOpen(false);
      setSelectedUser(null);
    }
  };

  return (
    <div>
      <UserFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        action={
          <Button
            onClick={handleSyncEmployees}
            isLoading={isSyncing}
            leftIcon={<RefreshCw className="h-3 w-3" />}
          >
            Sync Employee Data
          </Button>
        }
      />

      <UserList
        users={users}
        isLoading={isLoading}
        onChangeRole={handleChangeRoleClick}
        onToggleStatus={handleToggleStatusClick}
        onDelete={handleDeleteClick}
        pagination={paginationData ? {
          currentPage: paginationData.page,
          totalPages: paginationData.total_pages,
          totalCount: paginationData.total_count,
          pageSize: paginationData.page_size,
          hasNext: paginationData.has_next,
          hasPrevious: paginationData.has_previous,
        } : undefined}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
      />

      {/* Change Role Dialog */}
      <ChangeRoleDialog
        isOpen={isRoleDialogOpen}
        onClose={handleDialogClose}
        onConfirm={handleRoleChange}
        user={selectedUser}
        isLoading={isProcessing}
      />

      {/* Toggle Status Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isStatusDialogOpen}
        onClose={handleDialogClose}
        onConfirm={handleStatusChange}
        title={selectedUser?.is_active ? "Deactivate User" : "Activate User"}
        message={
          selectedUser?.is_active
            ? `Are you sure you want to deactivate "${selectedUser?.display_name}"? They will no longer be able to access the system.`
            : `Are you sure you want to activate "${selectedUser?.display_name}"? They will regain access to the system.`
        }
        confirmText={selectedUser?.is_active ? "Deactivate" : "Activate"}
        cancelText="Cancel"
        variant={selectedUser?.is_active ? "warning" : "info"}
        isLoading={isProcessing}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={handleDialogClose}
        onConfirm={handleDelete}
        title="Delete User"
        message={`Are you sure you want to delete "${selectedUser?.display_name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        isLoading={isProcessing}
      />
    </div>
  );
}
