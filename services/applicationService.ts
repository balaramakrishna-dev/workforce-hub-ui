import api from "./api";
import { API_CONFIG } from "@/constants";
import type {
  Application,
  ApplicationListItem,
  ApplicationDropdownItem,
  CreateApplicationPayload,
  UpdateApplicationPayload,
  ApplicationWithApiKey,
} from "@/types";

export const applicationService = {
  getAll: async (): Promise<ApplicationListItem[]> => {
    const response = await api.get<ApplicationListItem[]>(API_CONFIG.ENDPOINTS.APPLICATIONS.BASE);
    return response.data;
  },

  getDropdown: async (): Promise<ApplicationDropdownItem[]> => {
    const response = await api.get<ApplicationDropdownItem[]>(API_CONFIG.ENDPOINTS.APPLICATIONS.DROPDOWN);
    return response.data;
  },

  getById: async (id: string): Promise<Application> => {
    const response = await api.get<Application>(API_CONFIG.ENDPOINTS.APPLICATIONS.BY_ID(id));
    return response.data;
  },

  create: async (data: CreateApplicationPayload): Promise<ApplicationWithApiKey> => {
    const response = await api.post<ApplicationWithApiKey>(API_CONFIG.ENDPOINTS.APPLICATIONS.BASE, data);
    return response.data;
  },

  update: async (id: string, data: UpdateApplicationPayload): Promise<Application> => {
    const response = await api.put<Application>(API_CONFIG.ENDPOINTS.APPLICATIONS.BY_ID(id), data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(API_CONFIG.ENDPOINTS.APPLICATIONS.BY_ID(id));
  },

  regenerateApiKey: async (id: string): Promise<ApplicationWithApiKey> => {
    const response = await api.post<ApplicationWithApiKey>(API_CONFIG.ENDPOINTS.APPLICATIONS.REGENERATE_KEY(id));
    return response.data;
  },
};
