// Application Roles
export interface ApplicationRole {
  id: string;
  application_id: string;
  role_name: string;
  role_code: string;
  description?: string;
  is_default: boolean;
  created_at: string;
  updated_at?: string;
}

export interface CreateApplicationRolePayload {
  role_name: string;
  role_code: string;
  description?: string;
  is_default?: boolean;
}

export interface CreateApplicationRoleFormData {
  role_name: string;
  role_code: string;
  description: string;
  is_default: boolean;
}

export interface CreateApplicationRoleFormErrors {
  role_name?: string;
  role_code?: string;
  description?: string;
}
