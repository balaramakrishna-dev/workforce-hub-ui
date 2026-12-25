import api from "./api";
import { API_CONFIG } from "../constants/api";
import { storage } from "../utils/storage";
import { DEMO_MODE, DEMO_ACCESS_TOKEN, DEMO_REFRESH_TOKEN } from "@/lib/demo/config";
import type { User, TokenResponse, LoginResponse, LogoutResponse } from "@/types";

export const authService = {

    login: async (): Promise<void> => {
        // Demo mode: skip Microsoft sign-in and go straight in as the demo user
        if (DEMO_MODE) {
            storage.setTokens(DEMO_ACCESS_TOKEN, DEMO_REFRESH_TOKEN);
            globalThis.location.href = "/dashboard";
            return;
        }

        const frontendUrl = typeof globalThis === "undefined" ? "" : globalThis.location.origin;

        const respones = await api.get<LoginResponse>(API_CONFIG.ENDPOINTS.AUTH.LOGIN,{
            params: {
                frontend_url: frontendUrl,
            }
        });

        if (globalThis.window !== undefined) {
            globalThis.location.href = respones.data.auth_url;
        }
    },

    handleCallback: (accessToken: string, refreshToken: string): void => {
        storage.setTokens(accessToken, refreshToken);
    },

    refreshToken: async (): Promise<TokenResponse> => {
        const refreshToken = storage.getRefreshToken();
        if (!refreshToken) {
            throw new Error("No refresh token available");
        }

        const response = await api.post<TokenResponse>(API_CONFIG.ENDPOINTS.AUTH.REFRESH, {
            refresh_token: refreshToken,
        });

        storage.setTokens(response.data.access_token, response.data.refresh_token);
        return response.data;
    },

    logout: async (): Promise<void> => {
    const refreshToken = storage.getRefreshToken();

    if (refreshToken) {
        try{
            await api.post<LogoutResponse>(API_CONFIG.ENDPOINTS.AUTH.LOGOUT, {
                refresh_token: refreshToken,
            });
        } catch (error) {
            console.error("Logout failed:", error);
        }
    }

        storage.clearTokens();
    },

    logoutAll: async (): Promise<LogoutResponse> => {
        const response = await api.post<LogoutResponse>(API_CONFIG.ENDPOINTS.AUTH.LOGOUT_ALL);
        storage.clearTokens();
        return response.data;
    },

    getCurrentUser: async (): Promise<User> => {
        const response = await api.get<User>(API_CONFIG.ENDPOINTS.AUTH.ME);
        return response.data;
    },

    isLoggedIn: (): boolean => {
        return !!storage.getAccessToken();
    }
}