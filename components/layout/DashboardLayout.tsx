"use client";

import { ProtectedRoute, Copyright } from "@/components";
import { LAYOUT } from "@/constants";
import Sidebar from "./Sidebar";
import Header from "./Header";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <Sidebar />
        <div className={`${LAYOUT.SIDEBAR_MARGIN} flex min-h-screen flex-col`}>
          <Header />
          <main className="flex-1 p-4">{children}</main>
          <footer className="border-gray-200 px-8 py-2">
            <Copyright className="text-center" />
          </footer>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default DashboardLayout;
