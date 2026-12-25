import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { API_CONFIG } from "@/constants";
import { storage } from "@/utils/storage";
import { DEMO_MODE } from "@/lib/demo/config";
import { demoAdapter } from "@/lib/demo/mockAdapter";

interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Single refresh promise that all 401 requests will share
let refreshPromise: Promise<string> | null = null;

const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  // In demo mode every request is answered by the in-memory mock backend
  ...(DEMO_MODE ? { adapter: demoAdapter } : {}),
});

api.interceptors.request.use(
  (config) => {
    const token = storage.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    throw error;
  }
);

// Function to refresh the token - returns a promise that resolves to the new access token
const refreshAccessToken = async (): Promise<string> => {
  const refreshToken = storage.getRefreshToken();

  if (!refreshToken) {
    storage.clearTokens();
    if (globalThis.window !== undefined) {
      globalThis.location.href = "/login";
    }
    throw new Error("No refresh token available");
  }

  const response = await axios.post(
    `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.REFRESH}`,
    { refresh_token: refreshToken }
  );

  const { access_token, refresh_token: new_refresh_token } = response.data;
  storage.setTokens(access_token, new_refresh_token);

  return access_token;
};

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as CustomAxiosRequestConfig;

    // Don't retry if it's not a 401 or if already retried
    if (error.response?.status !== 401 || originalRequest._retry) {
      throw error;
    }

    // Don't retry refresh token requests to avoid infinite loops
    if (originalRequest.url?.includes(API_CONFIG.ENDPOINTS.AUTH.REFRESH)) {
      storage.clearTokens();
      if (globalThis.window !== undefined) {
        globalThis.location.href = "/login";
      }
      throw error;
    }

    originalRequest._retry = true;

    try {
      // If there's already a refresh in progress, wait for it
      // Otherwise, start a new refresh
      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null;
        });
      }

      const newAccessToken = await refreshPromise;
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      storage.clearTokens();
      if (globalThis.window !== undefined) {
        globalThis.location.href = "/login";
      }
      throw refreshError;
    }
  }
);

export default api;
