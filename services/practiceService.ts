import api from "./api";
import { API_CONFIG } from "@/constants";
import type { Practice, CreatePracticePayload, UpdatePracticePayload } from "@/types";

export const practiceService = {
  getAll: async (): Promise<Practice[]> => {
    const response = await api.get<Practice[]>(API_CONFIG.ENDPOINTS.PRACTICES.BASE);
    return response.data;
  },

  getById: async (id: string): Promise<Practice> => {
    const response = await api.get<Practice>(API_CONFIG.ENDPOINTS.PRACTICES.BY_ID(id));
    return response.data;
  },

  create: async (data: CreatePracticePayload): Promise<Practice> => {
    const response = await api.post<Practice>(API_CONFIG.ENDPOINTS.PRACTICES.BASE, data);
    return response.data;
  },

  update: async (id: string, data: UpdatePracticePayload): Promise<Practice> => {
    const response = await api.put<Practice>(API_CONFIG.ENDPOINTS.PRACTICES.BY_ID(id), data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(API_CONFIG.ENDPOINTS.PRACTICES.BY_ID(id));
  },

  assignHead: async (id: string, email: string): Promise<Practice> => {
    const response = await api.put<Practice>(API_CONFIG.ENDPOINTS.PRACTICES.HEAD(id), {
      email,
    });
    return response.data;
  },

  removeHead: async (id: string): Promise<Practice> => {
    const response = await api.delete<Practice>(API_CONFIG.ENDPOINTS.PRACTICES.HEAD(id));
    return response.data;
  },
};
