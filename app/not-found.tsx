"use client";

import Lottie from "lottie-react";
import notFoundAnimation from "@/public/animations/page-404.json";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-2xl">
        <Lottie
          animationData={notFoundAnimation}
          loop
          autoplay
          className="w-full h-96"
        />
      </div>
    </div>
  );
}
