"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { BRAND, IMAGES, SIDEBAR_SECTIONS, LAYOUT } from "@/constants";
import { useAuth } from "@/context/AuthContext";

const Sidebar = () => {
  const pathname = usePathname();
  const { user } = useAuth();

  const userRole = user?.user_role;
  const isSuperAdmin = userRole === "super_admin";

  // Filter sections and items based on user role
  const filteredSections = SIDEBAR_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => {
      // Check superAdminOnly first
      if (item.superAdminOnly && !isSuperAdmin) return false;
      // Check allowedRoles if specified
      if (item.allowedRoles && userRole && !item.allowedRoles.includes(userRole)) return false;
      return true;
    }),
  })).filter((section) => section.items.length > 0);

  return (
    <aside className={`fixed left-0 top-0 z-40 h-screen ${LAYOUT.SIDEBAR_WIDTH} border-r border-gray-200 bg-white`}>
      <div className="flex h-full flex-col">
        <div className="flex h-14 items-center justify-start gap-2 border-b border-gray-200 px-6">
          <Image
            src={IMAGES.LOGO_MINI}
            alt="Logo"
            width={32}
            height={32}
            className="h-4.5 w-4.5"
          />
          <span className="text-xl mt-1 font-heading text-blue-primary uppercase">
            {BRAND.SHORT_NAME}
          </span>
        </div>
        <nav className="flex-1 overflow-y-auto px-2 py-1.5 scrollbar-hide">
          {filteredSections.map((section) => (
            <div key={section.title} className="mb-2">
              <p className="px-1 mb-1 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                {section.title}
              </p>
              <ul className="space-y-1">
                {section.items.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-500 ease-in-out ${
                                    isActive
                                    ? "bg-blue-50 text-blue-primary"
                                    : "text-gray-700 hover:bg-gray-100"
                                }`}
                      >
                        <item.icon
                          className={`h-4 w-4 2xl:h-5 2xl:w-5 ${
                            isActive ? "text-blue-primary" : "text-gray-500"
                          }`}
                        />
                        <p className="text-responsive-xs">{item.label}</p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
