import api from "./api";
import { API_CONFIG } from "@/constants";
import type {
  ProjectListItem,
  ProjectDetail,
  CreateProjectPayload,
  UpdateProjectPayload,
  ProjectFilters,
  AddProjectMembersPayload,
  UpdateProjectMemberPayload,
  MemberHistoryResponse,
  MemberHistoryFilters,
} from "@/types";

export const projectService = {
  getAll: async (filters?: ProjectFilters): Promise<ProjectListItem[]> => {
    const params = new URLSearchParams();

    if (filters?.search) {
      params.append("search", filters.search);
    }
    if (filters?.status) {
      params.append("status", filters.status);
    }
    if (filters?.priority) {
      params.append("priority", filters.priority);
    }
    if (filters?.client_id) {
      params.append("client_id", filters.client_id);
    }
    if (filters?.practice_id) {
      params.append("practice_id", filters.practice_id);
    }
    if (filters?.include_inactive) {
      params.append("include_inactive", "true");
    }
    if (filters?.include_archived) {
      params.append("include_archived", "true");
    }

    const url = params.toString()
      ? `${API_CONFIG.ENDPOINTS.PROJECTS.BASE}?${params.toString()}`
      : API_CONFIG.ENDPOINTS.PROJECTS.BASE;

    const response = await api.get<ProjectListItem[]>(url);
    return response.data;
  },

  create: async (data: CreateProjectPayload): Promise<ProjectListItem> => {
    const response = await api.post<ProjectListItem>(
      API_CONFIG.ENDPOINTS.PROJECTS.BASE,
      data
    );
    return response.data;
  },

  getById: async (id: string): Promise<ProjectDetail> => {
    const response = await api.get<ProjectDetail>(
      API_CONFIG.ENDPOINTS.PROJECTS.BY_ID(id)
    );
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(API_CONFIG.ENDPOINTS.PROJECTS.BY_ID(id));
  },

  update: async (id: string, data: UpdateProjectPayload): Promise<ProjectDetail> => {
    const response = await api.put<ProjectDetail>(
      API_CONFIG.ENDPOINTS.PROJECTS.BY_ID(id),
      data
    );
    return response.data;
  },

  addMembers: async (projectId: string, data: AddProjectMembersPayload): Promise<ProjectDetail> => {
    const response = await api.post<ProjectDetail>(
      API_CONFIG.ENDPOINTS.PROJECTS.MEMBERS(projectId),
      data
    );
    return response.data;
  },

  updateMember: async (projectId: string, userId: string, data: UpdateProjectMemberPayload): Promise<void> => {
    await api.put(
      API_CONFIG.ENDPOINTS.PROJECTS.MEMBER_BY_ID(projectId, userId),
      data
    );
  },

  removeMember: async (projectId: string, userId: string): Promise<void> => {
    await api.delete(API_CONFIG.ENDPOINTS.PROJECTS.MEMBER_BY_ID(projectId, userId));
  },

  getMemberHistory: async (projectId: string, filters?: MemberHistoryFilters): Promise<MemberHistoryResponse> => {
    const params = new URLSearchParams();

    if (filters?.user_id) {
      params.append("user_id", filters.user_id);
    }
    if (filters?.action) {
      params.append("action", filters.action);
    }
    if (filters?.limit) {
      params.append("limit", filters.limit.toString());
    }
    if (filters?.offset) {
      params.append("offset", filters.offset.toString());
    }

    const url = params.toString()
      ? `${API_CONFIG.ENDPOINTS.PROJECTS.MEMBER_HISTORY(projectId)}?${params.toString()}`
      : API_CONFIG.ENDPOINTS.PROJECTS.MEMBER_HISTORY(projectId);

    const response = await api.get<MemberHistoryResponse>(url);
    return response.data;
  },
};
