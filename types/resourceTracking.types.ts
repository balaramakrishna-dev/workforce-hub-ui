import type { MemberAllocationType } from "./project.types";

export interface ResourceAllocation {
  project_id: string;
  project_name: string;
  project_code: string;
  role: string;
  allocation_type: MemberAllocationType;
  substitute_user_id: string | null;
  substitute_user_name: string | null;
  assigned_at: string;
}

export interface ClientProject {
  client_name: string;
  project_name: string;
}

export interface ResourceItem {
  user_id: string;
  display_name: string;
  email: string;
  practice_id: string | null;
  practice_code: string | null;
  is_active: boolean;
  client_projects: ClientProject[];
  allocations: ResourceAllocation[];
  total_allocations: number;
  billable_count: number;
  buffer_count: number;
  contract_buffer_count: number;
}

export type AllocationTypeFilter = "billable" | "buffer" | "contract_buffer";

export interface ResourceTrackingFilters {
  include_unassigned?: boolean;
  practice_id?: string;
  search?: string;
  allocation_type?: AllocationTypeFilter;
  page?: number;
  page_size?: number;
}

export interface ResourceTrackingResponse {
  resources: ResourceItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
  filters_applied: {
    include_unassigned: boolean;
  };
}
