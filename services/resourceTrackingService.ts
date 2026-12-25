import api from "./api";
import { API_CONFIG } from "@/constants";
import type { ResourceTrackingResponse, ResourceTrackingFilters } from "@/types";

export const resourceTrackingService = {
  getAll: async (filters?: ResourceTrackingFilters): Promise<ResourceTrackingResponse> => {
    const params = new URLSearchParams();

    if (filters?.include_unassigned !== undefined) {
      params.append("include_unassigned", String(filters.include_unassigned));
    }

    if (filters?.practice_id) {
      params.append("practice_id", filters.practice_id);
    }

    if (filters?.search) {
      params.append("search", filters.search);
    }

    if (filters?.allocation_type) {
      params.append("allocation_type", filters.allocation_type);
    }

    if (filters?.page) {
      params.append("page", String(filters.page));
    }

    if (filters?.page_size) {
      params.append("page_size", String(filters.page_size));
    }

    const queryString = params.toString();
    const url = queryString
      ? `${API_CONFIG.ENDPOINTS.RESOURCE_TRACKING.BASE}?${queryString}`
      : API_CONFIG.ENDPOINTS.RESOURCE_TRACKING.BASE;

    const response = await api.get<ResourceTrackingResponse>(url);
    return response.data;
  },
};
