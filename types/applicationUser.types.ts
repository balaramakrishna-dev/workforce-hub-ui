// Application Users (User Role Assignments)
export interface ApplicationUser {
  id: string;
  user_id: string;
  user_email: string;
  user_display_name: string;
  application_id: string;
  application_name: string;
  role_id?: string;
  role_name: string;
  role_code: string;
  assigned_by_name?: string;
  assigned_at: string;
  is_active: boolean;
}

export interface PaginatedApplicationUsersResponse {
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  data: ApplicationUser[];
}

export interface ApplicationUserFilters {
  page?: number;
  page_size?: number;
  include_inactive?: boolean;
  search?: string;
  role_code?: string;
}

export interface AssignUserToApplicationPayload {
  user_id: string;
  application_role_id: string;
}

export interface UpdateUserRolePayload {
  user_id: string;
  application_role_id: string;
}

export interface AssignUserResponse {
  message: string;
  assignment_id: string;
  user_id: string;
  application_id: string;
  role_id: string;
  role_name: string;
}

export interface UpdateUserRoleResponse {
  message: string;
  assignment_id: string;
  user_id: string;
  application_id: string;
  new_role_id: string;
  new_role_name: string;
}
