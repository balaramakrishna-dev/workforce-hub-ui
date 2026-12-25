"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/authService";
import { storage } from "@/utils/storage";
import { DEMO_MODE, DEMO_ACCESS_TOKEN, DEMO_REFRESH_TOKEN } from "@/lib/demo/config";
import type { User, AuthContextType } from "@/types";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const router = useRouter();

    const isAuthenticated = !!user;

    useEffect(() => {
        const checkAuth = async () => {
            // Demo mode bypasses sign-in: start every visit as the demo user
            if (DEMO_MODE && !storage.getAccessToken()) {
                storage.setTokens(DEMO_ACCESS_TOKEN, DEMO_REFRESH_TOKEN);
            }

            const accessToken = storage.getAccessToken();

            if(!accessToken) {
                setIsLoading(false);
                return;
            }

            try{
                const userData = await authService.getCurrentUser();
                setUser(userData);
            } catch (error) {
                console.error("Auth Check failed:", error);
                storage.clearTokens();
            } finally {
                setIsLoading(false);
            }
        }
        checkAuth();
    }, []);

    const login = useCallback(async () => {
    try {
      await authService.login();
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
      setUser(null);
      router.push("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      // Still clear local state even if API call fails
      setUser(null);
      storage.clearTokens();
      router.push("/login");
    }
  }, [router]);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      isAuthenticated,
      isLoading,
      login,
      logout,
    }),
    [user, isAuthenticated, isLoading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}