export type ProjectStatus = "active" | "on_hold" | "completed" | "archived";
export type ProjectPriority = "low" | "medium" | "high" | "critical";
export type BillingType = "billable" | "partial_billable" | "non_billable";
export type MemberAllocationType = "billable" | "buffer" | "contract_buffer";

export interface ProjectClient {
  id: string;
  name: string;
  location: string;
}

export interface ProjectUser {
  id: string;
  email: string;
  display_name: string;
}

export interface ProjectMember {
  id: string;
  project_id?: string;
  user_id: string;
  user_email: string;
  user_display_name: string;
  user_job_title: string | null;
  role: string;
  allocation_type: MemberAllocationType;
  substitute_user_id: string | null;
  substitute_user_name: string | null;
  assigned_by: string | null;
  assigned_by_name: string | null;
  assigned_at: string;
  start_date: string;
  end_date: string | null;
  is_active: boolean;
}

export interface ProjectDetail {
  id: string;
  name: string;
  code: string;
  description: string;
  client_id: string | null;
  client: ProjectClient | null;
  delivery_manager_id: string;
  delivery_manager: ProjectUser;
  project_manager_id: string | null;
  project_manager: ProjectUser | null;
  technical_manager_id: string | null;
  technical_manager: ProjectUser | null;
  status: ProjectStatus;
  priority: ProjectPriority;
  billing_type: BillingType;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
  practices: unknown[];
  members: ProjectMember[];
  created_by: string;
  creator: ProjectUser;
  created_at: string;
  updated_at: string;
}

export interface ProjectListItem {
  id: string;
  name: string;
  code: string;
  client_name: string;
  delivery_manager_name: string;
  project_manager_name: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  start_date: string | null;
  end_date: string | null;
  member_count: number;
  is_active: boolean;
  created_at: string;
}

export interface CreateProjectPayload {
  name: string;
  code: string;
  description?: string;
  client_id?: string;
  delivery_manager_id: string;
  project_manager_id?: string;
  technical_manager_id?: string;
  status?: ProjectStatus;
  priority?: ProjectPriority;
  billing_type?: BillingType;
  start_date?: string | null;
  end_date?: string | null;
}

export interface UpdateProjectPayload {
  name?: string;
  code?: string;
  description?: string;
  client_id?: string | null;
  delivery_manager_id?: string;
  project_manager_id?: string | null;
  technical_manager_id?: string | null;
  status?: ProjectStatus;
  priority?: ProjectPriority;
  billing_type?: BillingType;
  start_date?: string | null;
  end_date?: string | null;
  is_active?: boolean;
}

export interface ProjectFilters {
  search?: string | null;
  status?: ProjectStatus | null;
  priority?: ProjectPriority | null;
  client_id?: string | null;
  practice_id?: string | null;
  include_inactive?: boolean;
  include_archived?: boolean;
}

export interface CreateProjectFormData {
  name: string;
  code: string;
  description: string;
  client_id: string;
  delivery_manager_id: string;
  project_manager_id: string;
  technical_manager_id: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  billing_type: BillingType;
  start_date: string;
  end_date: string;
}

export interface CreateProjectFormErrors {
  name?: string;
  code?: string;
  description?: string;
  client_id?: string;
  delivery_manager_id?: string;
  project_manager_id?: string;
  technical_manager_id?: string;
  status?: string;
  priority?: string;
  billing_type?: string;
  start_date?: string;
  end_date?: string;
}

export interface EditProjectFormData {
  name: string;
  code: string;
  description: string;
  client_id: string;
  delivery_manager_id: string;
  project_manager_id: string;
  technical_manager_id: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  billing_type: BillingType;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export interface EditProjectFormErrors {
  name?: string;
  code?: string;
  description?: string;
  client_id?: string;
  delivery_manager_id?: string;
  project_manager_id?: string;
  technical_manager_id?: string;
  status?: string;
  priority?: string;
  billing_type?: string;
  start_date?: string;
  end_date?: string;
}

export const PROJECT_STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "on_hold", label: "On Hold" },
  { value: "completed", label: "Completed" },
  { value: "archived", label: "Archived" },
];

export const PROJECT_PRIORITY_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "critical", label: "Critical" },
];

export const BILLING_TYPE_OPTIONS = [
  { value: "billable", label: "Billable" },
  { value: "partial_billable", label: "Partial Billable" },
  { value: "non_billable", label: "Non Billable" },
];

export type ProjectMemberRole = "project_lead" | "project_member";

export interface AddProjectMemberPayload {
  user_id: string;
  role: ProjectMemberRole;
  allocation_type: MemberAllocationType;
  substitute_user_id?: string;
}

export interface AddProjectMembersPayload {
  members: AddProjectMemberPayload[];
}

export interface AddProjectMemberFormData {
  user_id: string;
  role: ProjectMemberRole;
  allocation_type: MemberAllocationType;
  substitute_user_id: string;
}

export interface AddProjectMemberFormErrors {
  user_id?: string;
  role?: string;
  allocation_type?: string;
  substitute_user_id?: string;
}

export interface UpdateProjectMemberPayload {
  role: string;
  allocation_type: MemberAllocationType;
  substitute_user_id?: string;
}

export interface UpdateProjectMemberFormData {
  role: ProjectMemberRole;
  allocation_type: MemberAllocationType;
  substitute_user_id: string;
}

export interface UpdateProjectMemberFormErrors {
  role?: string;
  allocation_type?: string;
  substitute_user_id?: string;
}

// Member History Types
export type MemberHistoryAction = "joined" | "left" | "allocation_changed" | "role_changed";

export interface MemberHistoryItem {
  id: string;
  project_id: string;
  user_id: string;
  user_display_name: string;
  action: MemberHistoryAction;
  old_role: string | null;
  new_role: string | null;
  old_allocation_type: MemberAllocationType | null;
  new_allocation_type: MemberAllocationType | null;
  start_date: string;
  end_date: string | null;
  performed_by: string;
  performed_by_name: string;
  performed_at: string;
  notes: string | null;
}

export interface MemberHistoryResponse {
  history: MemberHistoryItem[];
  total: number;
}

export interface MemberHistoryFilters {
  user_id?: string;
  action?: MemberHistoryAction;
  limit?: number;
  offset?: number;
}
