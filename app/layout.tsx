import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import localFont from "next/font/local";
import { Suspense } from "react";
import ProgressBar from "@/components/ProgressBar";
import { BRAND } from "@/constants/brand";
import OfflineDetector from "@/components/ui/OfflineDetector";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";
import "nprogress/nprogress.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const azonix = localFont({
  src: "../fonts/Azonix.otf",
  variable: "--font-azonix",
  display: "swap",
});

export const metadata: Metadata = {
  title: BRAND.APP_NAME,
  description: "Project Management Application",
  icons: {
    icon: BRAND.LOGO_MINI,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${poppins.variable} ${azonix.variable} antialiased bg-white`}
      >
        <ToastProvider>
          <AuthProvider>
            <OfflineDetector />
            <Suspense fallback={null}>
              <ProgressBar />
            </Suspense>
            {children}
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
