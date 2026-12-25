import { STORAGE_KEYS } from "@/constants";

export const storage = {
    getAccessToken: (): string | null => {
        if (globalThis.window === undefined) return null;
        return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    },

    setAccessToken: (token: string): void => {
        if (globalThis.window === undefined) return;
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
    },

    getRefreshToken: (): string | null => {
        if (globalThis.window === undefined) return null;
        return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    },

    setRefreshToken: (token: string): void => {
        if (globalThis.window === undefined) return;
        localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, token);
    },

    clearTokens: (): void => {
        if (globalThis.window === undefined) return;
        localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    },

    setTokens: (accessToken: string, refreshToken: string): void => {
        storage.setAccessToken(accessToken);
        storage.setRefreshToken(refreshToken);
    }
}