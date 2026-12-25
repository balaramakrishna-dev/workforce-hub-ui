"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Lottie from "lottie-react";
import MicrosoftLoginButton from "@/components/ui/MicrosoftLoginButton";
import { IMAGES, TEXT } from "@/constants";
import { Copyright } from "@/components";
import { useAuth } from "@/context/AuthContext";
import { DEMO_MODE } from "@/lib/demo/config";
import { useToast } from "@/components/ui/Toast";
import shapeLoading from "@/public/animations/shape-loading.json";

export default function LoginPage() {
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const { isAuthenticated, isLoading, login } = useAuth();
  const router = useRouter();
  const toast = useToast();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push("/dashboard");
    }
  }, [isAuthenticated, isLoading, router]);

  const handleMicrosoftLogin = async () => {
    try {
      setIsLoggingIn(true);
      await login();
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Failed to initiate login. Please try again.");
      setIsLoggingIn(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Lottie
          animationData={shapeLoading}
          loop
          autoplay
          className="w-40 h-40 lg:w-56 lg:h-56 2xl:w-72 2xl:h-72"
        />
      </div>
    );
  }

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="flex min-h-screen items-center justify-center relative font-poppins">
      <div
        className="absolute top-0 right-0 w-[400px] h-[400px] opacity-20 pointer-events-none"
        style={{
          background: `radial-gradient(circle at top right, #4ac7f2 0%, #1db9ef 30%, transparent 70%)`,
        }}
      />

      <div
        className="absolute bottom-0 left-0 w-[400px] h-[400px] opacity-20 pointer-events-none"
        style={{
          background: `radial-gradient(circle at bottom left, #07439c 0%, #1db9ef 30%, transparent 70%)`,
        }}
      />
      <div className="w-full max-w-md px-6 space-y-5">
        <div className="flex flex-col items-center justify-center gap-4">
          <Image
            src={IMAGES.LOGO_MINI}
            alt={TEXT.ALT_LOGO}
            width={52}
            height={52}
            className="h-12 w-12 object-contain"
          />
          <div className="text-center">
            <h1 className="text-2xl font-semibold text-[#000000] mb-2">
              {TEXT.LOGIN_WELCOME}
            </h1>
            <p className="text-sm text-gray-400 italic">{TEXT.LOGIN_SUBTITLE}</p>
            <p className="text-md text-gray-500 mt-1">{TEXT.LOGIN_TAGLINE}</p>
          </div>
        </div>

        <div className="space-y-4">
          <MicrosoftLoginButton
            onClick={handleMicrosoftLogin}
            loading={isLoggingIn}
            disabled={isLoggingIn}
          />
          {DEMO_MODE && (
            <p className="text-center text-xs text-gray-500 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
              Demo mode: sign-in is simulated and all data is fictional.
            </p>
          )}
        </div>

        <div className="text-center">
          <Copyright />
        </div>
      </div>
    </div>
  );
}
