// Backend URL comes from the environment; defaults to a local API.
// (Ignored in demo mode, where requests never leave the browser.)
const getApiBaseUrl = (): string => process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

export const API_CONFIG = {
    BASE_URL: getApiBaseUrl(),
    ENDPOINTS: {
        AUTH: {
            LOGIN: "/api/v1/auth/login",
            CALLBACK: "/api/v1/auth/callback",
            REFRESH: "/api/v1/auth/refresh",
            LOGOUT: "/api/v1/auth/logout",
            LOGOUT_ALL: "/api/v1/auth/logout-all",
            ME: "/api/v1/auth/me"
        },
        USERS: {
            BASE: "/api/v1/users",
            PAGINATED: "/api/v1/users/paginated",
            UNASSIGNED: "/api/v1/users/unassigned",
            ME: "/api/v1/users/me",
            BY_ID: (id: string) => `/api/v1/users/${id}`,
            ROLE: (id: string) => `/api/v1/users/${id}/role`,
            STATUS: (id: string) => `/api/v1/users/${id}/status`,
        },
        PRACTICES: {
            BASE: "/api/v1/practices",
            BY_ID: (id: string) => `/api/v1/practices/${id}`,
            HEAD: (id: string) => `/api/v1/practices/${id}/head`,
        },
        ORGANIZATION: {
            EMPLOYEES: "/api/v1/organization/employees",
            SYNC: "/api/v1/organization/sync",
        },
        CLIENTS: {
            BASE: "/api/v1/clients",
            PAGINATED: "/api/v1/clients/paginated",
            DROPDOWN: "/api/v1/clients/dropdown",
            BY_ID: (id: string) => `/api/v1/clients/${id}`,
        },
        APPLICATIONS: {
            BASE: "/api/v1/applications",
            DROPDOWN: "/api/v1/applications/dropdown",
            BY_ID: (id: string) => `/api/v1/applications/${id}`,
            REGENERATE_KEY: (id: string) => `/api/v1/applications/${id}/regenerate-key`,
            ROLES: {
                BASE: (applicationId: string) => `/api/v1/applications/${applicationId}/roles`,
                BY_ID: (applicationId: string, roleId: string) => `/api/v1/applications/${applicationId}/roles/${roleId}`,
            },
            USERS: {
                BASE: (applicationId: string) => `/api/v1/applications/${applicationId}/users`,
                BY_ID: (applicationId: string, userId: string) => `/api/v1/applications/${applicationId}/users/${userId}`,
            },
        },
        PROJECTS: {
            BASE: "/api/v1/projects",
            BY_ID: (id: string) => `/api/v1/projects/${id}`,
            MEMBERS: (id: string) => `/api/v1/projects/${id}/members`,
            MEMBER_BY_ID: (projectId: string, userId: string) => `/api/v1/projects/${projectId}/members/${userId}`,
            MEMBER_HISTORY: (id: string) => `/api/v1/projects/${id}/members/history`,
        },
        RESOURCE_TRACKING: {
            BASE: "/api/v1/resource-tracking",
        },
    },
} as const;

export const STORAGE_KEYS = {
    ACCESS_TOKEN: "access_token",
    REFRESH_TOKEN: "refresh_token",
} as const;