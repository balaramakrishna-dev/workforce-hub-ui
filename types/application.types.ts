export interface Application {
  id: string;
  name: string;
  code: string;
  sub_heading?: string;
  description?: string;
  base_url: string;
  color: string;
  api_key_prefix: string;
  api_key_created_at?: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface ApplicationListItem {
  id: string;
  name: string;
  code: string;
  base_url: string;
  color: string;
  api_key_prefix: string;
  is_active: boolean;
  created_at: string;
}

export interface ApplicationDropdownItem {
  id: string;
  name: string;
  code: string;
}

export interface CreateApplicationPayload {
  name: string;
  code: string;
  sub_heading: string;
  description?: string;
  base_url: string;
  color: string;
}

export interface UpdateApplicationPayload {
  name: string;
  code: string;
  sub_heading: string;
  description?: string;
  base_url: string;
  color: string;
  is_active: boolean;
}

export interface ApplicationWithApiKey extends Application {
  api_key: string;
}

export interface CreateApplicationFormData {
  name: string;
  code: string;
  sub_heading: string;
  description: string;
  base_url: string;
  color: string;
}

export interface CreateApplicationFormErrors {
  name?: string;
  code?: string;
  sub_heading?: string;
  description?: string;
  base_url?: string;
}
