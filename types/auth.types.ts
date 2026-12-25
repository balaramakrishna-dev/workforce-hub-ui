export type UserRole = "super_admin" | "admin" | "delivery_head" | "practice_head" | "technical_manager" | "employee";

export interface User {
    id: string;
    email: string;
    user_principal_name: string;
    display_name: string;
    given_name: string;
    surname: string;
    job_title: string | null;
    mobile_phone: string | null;
    business_phone: string | null;
    office_location: string | null;
    preferred_language: string | null;
    avatar_url: string | null;
    user_role: UserRole;
    is_active: boolean;
    microsoft_id: string;
    practice_code: string | null;
    profile_synced_at: string | null;
    last_login_at: string | null;
    login_count: number;
    created_at: string;
    updated_at: string;
}

export interface TokenResponse {
    access_token: string;
    refresh_token: string;
    token_type: string;
    expires_in: number;
}

export interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: () => Promise<void>;
    logout: () => Promise<void>;
}

export interface LoginResponse {
    auth_url: string;
}

export interface LogoutResponse {
    message: string;
}

// User list item (lighter version for list views)
export interface UserListItem {
    id: string;
    email: string;
    user_principal_name: string;
    display_name: string;
    user_role: UserRole;
    is_active: boolean;
    job_title: string | null;
    avatar_url: string | null;
    practice_code: string | null;
    last_login_at: string | null;
}

// Paginated response for user list
export interface PaginatedUsersResponse {
    users: UserListItem[];
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
    has_next: boolean;
    has_previous: boolean;
}

// Pagination params for requests
export interface PaginationParams {
    page?: number;
    page_size?: number;
}