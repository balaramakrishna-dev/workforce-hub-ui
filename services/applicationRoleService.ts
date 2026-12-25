import api from "./api";
import { API_CONFIG } from "@/constants";
import type {
  ApplicationRole,
  CreateApplicationRolePayload,
} from "@/types";

export const applicationRoleService = {
  getAll: async (applicationId: string): Promise<ApplicationRole[]> => {
    const response = await api.get<ApplicationRole[]>(
      API_CONFIG.ENDPOINTS.APPLICATIONS.ROLES.BASE(applicationId)
    );
    return Array.isArray(response.data) ? response.data : [];
  },

  getById: async (applicationId: string, roleId: string): Promise<ApplicationRole> => {
    const response = await api.get<ApplicationRole>(
      API_CONFIG.ENDPOINTS.APPLICATIONS.ROLES.BY_ID(applicationId, roleId)
    );
    return response.data;
  },

  create: async (
    applicationId: string,
    data: CreateApplicationRolePayload | CreateApplicationRolePayload[]
  ): Promise<ApplicationRole | ApplicationRole[]> => {
    const response = await api.post<ApplicationRole | ApplicationRole[]>(
      API_CONFIG.ENDPOINTS.APPLICATIONS.ROLES.BASE(applicationId),
      data
    );
    return response.data;
  },

  update: async (
    applicationId: string,
    roleId: string,
    data: Partial<CreateApplicationRolePayload>
  ): Promise<ApplicationRole> => {
    const response = await api.put<ApplicationRole>(
      API_CONFIG.ENDPOINTS.APPLICATIONS.ROLES.BY_ID(applicationId, roleId),
      data
    );
    return response.data;
  },

  delete: async (applicationId: string, roleId: string): Promise<void> => {
    await api.delete(
      API_CONFIG.ENDPOINTS.APPLICATIONS.ROLES.BY_ID(applicationId, roleId)
    );
  },
};
