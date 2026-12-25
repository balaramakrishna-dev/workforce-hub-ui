"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { PROFILE_ITEMS, SIDEBAR_SECTIONS } from "@/constants";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

const getPageTitle = (pathname: string): string => {
  // Check sidebar sections for matching route
  for (const section of SIDEBAR_SECTIONS) {
    for (const item of section.items) {
      if (pathname === item.href || pathname.startsWith(item.href + "/")) {
        return item.label;
      }
    }
  }

  // Check profile items
  for (const item of PROFILE_ITEMS) {
    if (pathname === item.href || pathname.startsWith(item.href + "/")) {
      return item.label;
    }
  }

  // Default fallback
  return "Dashboard";
};

const Header = () => {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const pageTitle = getPageTitle(pathname);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogoutClick = () => {
    setIsOpen(false);
    setIsLogoutOpen(true);
  };

  const handleLogoutConfirm = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
      setIsLogoutOpen(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 h-14 border-b border-gray-200 bg-white">
        <div className="flex h-full items-center justify-between px-4">
          <h1 className="text-lg font-semibold text-gray-900">{pageTitle}</h1>
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="flex items-center gap-2 rounded-lg px-2 py-2 transition-colors hover:bg-gray-100 cursor-pointer"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-medium text-blue-600">
                {user?.display_name?.charAt(0) || "U"}
              </div>
              <div className="text-left max-w-32">
                <p className="text-xs font-medium text-gray-900 truncate">
                  {user?.display_name}
                </p>
                <p className="text-xs text-gray-500 capitalize truncate">
                  {user?.user_role?.replace("_", " ")}
                </p>
              </div>
              <ChevronDown className={`h-4 w-4 text-gray-500 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>

            <div
              className={`absolute right-0 mt-2 w-56 rounded-lg border border-gray-200 bg-white pt-2 shadow-lg transition-all duration-500 ease-in-out origin-top-right transform ${
                isOpen
                  ? "opacity-100 scale-100 translate-y-0 visible"
                  : "opacity-0 scale-95 -translate-y-1 invisible pointer-events-none"
              }`}
            >
                {/* User Info */}
                <div className="border-b border-gray-100 px-3 py-1">
                  <p className="text-xs font-medium text-gray-900 truncate">
                    {user?.display_name}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                </div>

                {/* Menu Items */}
                <div className="py-2">
                  {PROFILE_ITEMS.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
                    >
                      <item.icon className="h-3.5 w-3.5 text-gray-500" />
                      <p className="text-xs">{item.label}</p>
                    </Link>
                  ))}
                </div>

                {/* Logout */}
                <div className="border-t border-gray-100">
                  <button
                    onClick={handleLogoutClick}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <LogOut className="h-3 w-3" />
                    <p className="text-xs">Logout</p>
                  </button>
                </div>
              </div>
          </div>
        </div>
      </header>

      <ConfirmDialog
        isOpen={isLogoutOpen}
        onClose={() => setIsLogoutOpen(false)}
        onConfirm={handleLogoutConfirm}
        title="Logout"
        message="Are you sure you want to logout? You will need to sign in again to access your account."
        confirmText="Logout"
        cancelText="Cancel"
        variant="warning"
        isLoading={isLoggingOut}
      />
    </>
  );
};

export default Header;
