import {
  LayoutDashboard,
  CheckSquare,
  Calendar,
  Layers,
  BarChart3,
  Briefcase,
  Users,
  UserPlus,
  UserCog,
  Building2,
  Settings,
  User,
  Clock,
  AppWindow,
  ShieldCheck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface SidebarItem {
  label: string;
  href: string;
  icon: LucideIcon;
  superAdminOnly?: boolean;
  allowedRoles?: string[];
}

export interface SidebarSection {
  title: string;
  items: SidebarItem[];
}

export const SIDEBAR_SECTIONS: SidebarSection[] = [
  {
    title: "MAIN",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "My Tasks", href: "/tasks", icon: CheckSquare },
      { label: "Calendar", href: "/calendar", icon: Calendar },
    ],
  },
  {
    title: "PROJECTS",
    items: [
      { label: "All Projects", href: "/all-projects", icon: Layers },
      { label: "Resource Tracking", href: "/resource-tracking", icon: BarChart3, allowedRoles: ["super_admin", "admin", "delivery_head", "practice_head", "technical_manager"] },
    ],
  },
  {
    title: "ORGANIZATION",
    items: [
      { label: "Practices", href: "/practices", icon: Briefcase, superAdminOnly: true },
      { label: "Team Members", href: "/users", icon: Users },
      { label: "Invitations", href: "/invitations", icon: UserPlus },
    ],
  },
  {
    title: "SETTINGS",
    items: [
      { label: "Employee Management", href: "/admin/employees", icon: UserCog, superAdminOnly: true },
      { label: "Client Management", href: "/admin/clients", icon: Building2, superAdminOnly: true },
      { label: "Applications", href: "/admin/applications", icon: AppWindow, superAdminOnly: true },
      { label: "Role Management", href: "/admin/roles", icon: ShieldCheck, superAdminOnly: true },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

export const PROFILE_ITEMS = [
  { icon: User, label: "My Profile", href: "/profile" },
  { icon: Clock, label: "My Sessions", href: "/sessions" },
  { icon: Settings, label: "Preferences", href: "/preferences" },
] as const;

export const ROUTES = {
  DASHBOARD: "/dashboard",
  APPLICATIONS: {
    LIST: "/admin/applications",
    DETAIL: (id: string) => `/admin/applications/${id}`,
  },
  PRACTICES: {
    LIST: "/practices",
    DETAIL: (id: string) => `/practices/${id}`,
  },
  CLIENTS: {
    LIST: "/admin/clients",
    DETAIL: (id: string) => `/admin/clients/${id}`,
  },
  EMPLOYEES: {
    LIST: "/admin/employees",
  },
} as const;
