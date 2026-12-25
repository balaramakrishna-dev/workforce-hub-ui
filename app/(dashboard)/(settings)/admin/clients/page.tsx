"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus } from "lucide-react";
import { Button, ConfirmDialog } from "@/components";
import {
  ClientList,
  ClientFilters,
  CreateClientForm,
  EditClientForm,
} from "@/components/clients";
import { useToast } from "@/components/ui/Toast";
import { clientService, type ClientFilters as ClientFiltersType } from "@/services/clientService";
import type { ClientListItem, Client, ApiErrorResponse, PaginatedClientsResponse } from "@/types";
import { AxiosError } from "axios";

interface PaginatedClientFilters extends ClientFiltersType {
  page?: number;
  page_size?: number;
}

const DEFAULT_PAGE_SIZE = 10;

export default function ClientManagementPage() {
  const [clients, setClients] = useState<ClientListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<ClientFiltersType>({
    include_inactive: false,
    search: null,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [paginationData, setPaginationData] = useState<Omit<PaginatedClientsResponse, "clients"> | null>(null);
  const toast = useToast();

  // Form states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<ClientListItem | null>(null);
  const [selectedClientDetails, setSelectedClientDetails] = useState<Client | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isFetchingDetails, setIsFetchingDetails] = useState(false);

  const fetchClients = useCallback(async (paginatedFilters: PaginatedClientFilters) => {
    setIsLoading(true);
    try {
      const data = await clientService.getPaginated(paginatedFilters);
      setClients(data.clients);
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
      const message = axiosError.response?.data?.message || "Failed to fetch clients";
      toast.error(message);
      setClients([]);
      setPaginationData(null);
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchClients({ ...filters, page: currentPage, page_size: pageSize });
  }, [fetchClients, filters, currentPage, pageSize]);

  const handleFilterChange = (newFilters: ClientFiltersType) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
  };

  const handleCreateSuccess = () => {
    fetchClients({ ...filters, page: currentPage, page_size: pageSize });
  };

  const handleEdit = async (client: ClientListItem) => {
    setSelectedClient(client);
    setIsFetchingDetails(true);
    try {
      const details = await clientService.getById(client.id);
      setSelectedClientDetails(details);
      setIsEditOpen(true);
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to fetch client details";
      toast.error(message);
    } finally {
      setIsFetchingDetails(false);
    }
  };

  const handleEditSuccess = () => {
    fetchClients({ ...filters, page: currentPage, page_size: pageSize });
    setSelectedClient(null);
    setSelectedClientDetails(null);
  };

  const handleEditClose = () => {
    setIsEditOpen(false);
    setSelectedClient(null);
    setSelectedClientDetails(null);
  };

  const handleDeleteClick = (client: ClientListItem) => {
    setSelectedClient(client);
    setIsDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedClient) return;

    setIsDeleting(true);
    try {
      await clientService.delete(selectedClient.id);
      toast.success("Client deleted successfully");
      setIsDeleteOpen(false);
      setSelectedClient(null);
      fetchClients({ ...filters, page: currentPage, page_size: pageSize });
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to delete client";
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setIsDeleteOpen(false);
    setSelectedClient(null);
  };

  return (
    <div>
      <ClientFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        action={
          <Button
            onClick={() => setIsCreateOpen(true)}
            leftIcon={<Plus className="h-3 w-3" />}
          >
            Add Client
          </Button>
        }
      />

      <ClientList
        clients={clients}
        isLoading={isLoading || isFetchingDetails}
        onEdit={handleEdit}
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

      {/* Create Client Form */}
      <CreateClientForm
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={handleCreateSuccess}
      />

      {/* Edit Client Form */}
      <EditClientForm
        isOpen={isEditOpen}
        onClose={handleEditClose}
        onSuccess={handleEditSuccess}
        client={selectedClientDetails}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDelete}
        title="Delete Client"
        message={`Are you sure you want to delete "${selectedClient?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
