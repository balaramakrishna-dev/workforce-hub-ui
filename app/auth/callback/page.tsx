"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Lottie from "lottie-react";
import { authService } from "@/services/authService";
import { useToast } from "@/components/ui/Toast";
import shapeLoading from "@/public/animations/shape-loading.json";

export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  const hasProcessed = useRef(false);

  useEffect(() => {
    const handleCallback = async () => {
      if (hasProcessed.current) return;
      hasProcessed.current = true;

      const accessToken = searchParams.get("access_token");
      const refreshToken = searchParams.get("refresh_token");
      const error = searchParams.get("error");

      if (error) {
        toast.error("Authentication failed. Please try again.");
        router.push("/login");
        return;
      }

      if (!accessToken || !refreshToken) {
        toast.error("Invalid callback. Missing tokens.");
        router.push("/login");
        return;
      }

      try {
        authService.handleCallback(accessToken, refreshToken);
        await authService.getCurrentUser();
        toast.success("Login successful! Redirecting...");
        router.push("/dashboard");
      } catch (error) {
        console.error("Callback handling failed:", error);
        toast.error("Failed to complete authentication.");
        router.push("/login");
      }
    };

    handleCallback();
  }, [searchParams, router, toast]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Lottie
          animationData={shapeLoading}
          loop
          autoplay
          className="w-40 h-40 lg:w-56 lg:h-56 2xl:w-72 2xl:h-72"
        />
        <p className="text-gray-600">Completing authentication...</p>
      </div>
    </div>
  );
}
