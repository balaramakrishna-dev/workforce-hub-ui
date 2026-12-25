"use client";

import { useState, useEffect } from "react";
import Lottie from "lottie-react";
import internetConnection from "@/public/animations/internet-connection.json";

export default function OfflineDetector() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    // Check initial state
    setIsOffline(!navigator.onLine);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/95 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4">
        <Lottie
          animationData={internetConnection}
          loop
          autoplay
          className="w-64 h-64 lg:w-80 lg:h-80 2xl:w-96 2xl:h-96"
        />
        <p className="text-lg font-medium text-gray-700">No Internet Connection</p>
        <p className="text-sm text-gray-500">Please check your connection and try again</p>
      </div>
    </div>
  );
}
