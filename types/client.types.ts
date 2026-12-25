export interface ClientCreator {
  id: string;
  display_name: string;
}

export interface Client {
  id: string;
  name: string;
  location: string;
  description: string;
  is_active: boolean;
  created_by: string;
  creator: ClientCreator;
  updated_by: string | null;
  updater: ClientCreator | null;
  created_at: string;
  updated_at: string;
}

export interface ClientListItem {
  id: string;
  name: string;
  location: string;
  is_active: boolean;
  created_by_name: string;
  created_at: string;
}

export interface ClientDropdownItem {
  id: string;
  name: string;
  location: string;
}

export interface PaginatedClientsResponse {
  clients: ClientListItem[];
  page: number;
  page_size: number;
  total_count: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface CreateClientPayload {
  name: string;
  location: string;
  description: string;
}

export interface UpdateClientPayload {
  name: string;
  location: string;
  description: string;
  is_active: boolean;
}

export interface ClientFilters {
  search: string | null;
  include_inactive: boolean;
}

export interface PaginatedClientFilters extends ClientFilters {
  page?: number;
  page_size?: number;
}

export interface ClientFormData {
  name: string;
  location: string;
  description: string;
}

export interface ClientFormErrors {
  name?: string;
  location?: string;
  description?: string;
}
