import api from "./api";
import { API_CONFIG } from "@/constants";
import type { User, UserListItem, UserRole, PaginatedUsersResponse, PaginationParams } from "@/types";

export interface UserFilters {
  include_inactive?: boolean;
  role?: string | null;
  search?: string | null;
}

export interface PaginatedUserFilters extends UserFilters, PaginationParams {}

export const userService = {
  getAll: async (filters?: UserFilters): Promise<UserListItem[]> => {
    const params = new URLSearchParams();

    if (filters?.include_inactive) {
      params.append("include_inactive", "true");
    }
    if (filters?.role) {
      params.append("role", filters.role);
    }
    if (filters?.search) {
      params.append("search", filters.search);
    }

    const queryString = params.toString();
    const url = queryString
      ? `${API_CONFIG.ENDPOINTS.USERS.BASE}?${queryString}`
      : API_CONFIG.ENDPOINTS.USERS.BASE;

    const response = await api.get<UserListItem[]>(url);
    return response.data;
  },

  getPaginated: async (filters?: PaginatedUserFilters): Promise<PaginatedUsersResponse> => {
    const params = new URLSearchParams();

    // Pagination params
    params.append("page", String(filters?.page ?? 1));
    params.append("page_size", String(filters?.page_size ?? 10));

    // Filter params
    if (filters?.include_inactive) {
      params.append("include_inactive", "true");
    }
    if (filters?.role) {
      params.append("role", filters.role);
    }
    if (filters?.search) {
      params.append("search", filters.search);
    }

    const url = `${API_CONFIG.ENDPOINTS.USERS.PAGINATED}?${params.toString()}`;
    const response = await api.get<PaginatedUsersResponse>(url);
    return response.data;
  },

  getUnassigned: async (filters?: PaginationParams & { search?: string }): Promise<PaginatedUsersResponse> => {
    const params = new URLSearchParams();

    // Pagination params
    params.append("page", String(filters?.page ?? 1));
    params.append("page_size", String(filters?.page_size ?? 100));

    // Filter params
    if (filters?.search) {
      params.append("search", filters.search);
    }

    const url = `${API_CONFIG.ENDPOINTS.USERS.UNASSIGNED}?${params.toString()}`;
    const response = await api.get<PaginatedUsersResponse>(url);
    return response.data;
  },

  getMe: async (): Promise<User> => {
    const response = await api.get<User>(API_CONFIG.ENDPOINTS.USERS.ME);
    return response.data;
  },

  getById: async (id: string): Promise<User> => {
    const response = await api.get<User>(API_CONFIG.ENDPOINTS.USERS.BY_ID(id));
    return response.data;
  },

  changeRole: async (id: string, role: UserRole): Promise<UserListItem> => {
    const response = await api.put<UserListItem>(API_CONFIG.ENDPOINTS.USERS.ROLE(id), { user_role: role });
    return response.data;
  },

  changeStatus: async (id: string, isActive: boolean): Promise<UserListItem> => {
    const response = await api.put<UserListItem>(API_CONFIG.ENDPOINTS.USERS.STATUS(id), { is_active: isActive });
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(API_CONFIG.ENDPOINTS.USERS.BY_ID(id));
  },
};
