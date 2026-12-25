import api from "./api";
import { API_CONFIG } from "@/constants";
import type {
  Client,
  ClientListItem,
  ClientDropdownItem,
  PaginatedClientsResponse,
  CreateClientPayload,
  UpdateClientPayload,
  PaginatedClientFilters,
} from "@/types";

export interface ClientFilters {
  search: string | null;
  include_inactive: boolean;
}

export const clientService = {
  getAll: async (filters?: ClientFilters): Promise<ClientListItem[]> => {
    const params = new URLSearchParams();
    if (filters?.search) {
      params.append("search", filters.search);
    }
    if (filters?.include_inactive) {
      params.append("include_inactive", "true");
    }
    const url = params.toString()
      ? `${API_CONFIG.ENDPOINTS.CLIENTS.BASE}?${params.toString()}`
      : API_CONFIG.ENDPOINTS.CLIENTS.BASE;
    const response = await api.get<ClientListItem[]>(url);
    return response.data;
  },

  getPaginated: async (filters?: PaginatedClientFilters): Promise<PaginatedClientsResponse> => {
    const params = new URLSearchParams();
    params.append("page", String(filters?.page ?? 1));
    params.append("page_size", String(filters?.page_size ?? 10));
    if (filters?.search) {
      params.append("search", filters.search);
    }
    if (filters?.include_inactive) {
      params.append("include_inactive", "true");
    }
    const url = `${API_CONFIG.ENDPOINTS.CLIENTS.PAGINATED}?${params.toString()}`;
    const response = await api.get<PaginatedClientsResponse>(url);
    return response.data;
  },

  getDropdown: async (): Promise<ClientDropdownItem[]> => {
    const response = await api.get<ClientDropdownItem[]>(API_CONFIG.ENDPOINTS.CLIENTS.DROPDOWN);
    return response.data;
  },

  getById: async (id: string): Promise<Client> => {
    const response = await api.get<Client>(API_CONFIG.ENDPOINTS.CLIENTS.BY_ID(id));
    return response.data;
  },

  create: async (data: CreateClientPayload): Promise<Client> => {
    const response = await api.post<Client>(API_CONFIG.ENDPOINTS.CLIENTS.BASE, data);
    return response.data;
  },

  update: async (id: string, data: UpdateClientPayload): Promise<Client> => {
    const response = await api.put<Client>(API_CONFIG.ENDPOINTS.CLIENTS.BY_ID(id), data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(API_CONFIG.ENDPOINTS.CLIENTS.BY_ID(id));
  },
};
