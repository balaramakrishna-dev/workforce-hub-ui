import api from "./api";
import { API_CONFIG } from "@/constants";
import type {
  ApplicationUser,
  PaginatedApplicationUsersResponse,
  ApplicationUserFilters,
  AssignUserToApplicationPayload,
  UpdateUserRolePayload,
  AssignUserResponse,
  UpdateUserRoleResponse,
} from "@/types";

export const applicationUserService = {
  getPaginated: async (
    applicationId: string,
    filters?: ApplicationUserFilters
  ): Promise<PaginatedApplicationUsersResponse> => {
    const params: Record<string, string | number | boolean> = {};

    if (filters?.page) params.page = filters.page;
    if (filters?.page_size) params.page_size = filters.page_size;
    if (filters?.include_inactive) params.include_inactive = filters.include_inactive;
    if (filters?.search) params.search = filters.search;
    if (filters?.role_code) params.role_code = filters.role_code;

    const response = await api.get<PaginatedApplicationUsersResponse>(
      API_CONFIG.ENDPOINTS.APPLICATIONS.USERS.BASE(applicationId),
      { params }
    );
    return response.data;
  },

  getById: async (
    applicationId: string,
    userId: string
  ): Promise<ApplicationUser> => {
    const response = await api.get<ApplicationUser>(
      API_CONFIG.ENDPOINTS.APPLICATIONS.USERS.BY_ID(applicationId, userId)
    );
    return response.data;
  },

  assign: async (
    applicationId: string,
    data: AssignUserToApplicationPayload
  ): Promise<AssignUserResponse> => {
    const response = await api.post<AssignUserResponse>(
      API_CONFIG.ENDPOINTS.APPLICATIONS.USERS.BASE(applicationId),
      data
    );
    return response.data;
  },

  updateRole: async (
    applicationId: string,
    userId: string,
    data: UpdateUserRolePayload
  ): Promise<UpdateUserRoleResponse> => {
    const response = await api.put<UpdateUserRoleResponse>(
      API_CONFIG.ENDPOINTS.APPLICATIONS.USERS.BY_ID(applicationId, userId),
      data
    );
    return response.data;
  },

  remove: async (applicationId: string, userId: string): Promise<void> => {
    await api.delete(
      API_CONFIG.ENDPOINTS.APPLICATIONS.USERS.BY_ID(applicationId, userId)
    );
  },
};
