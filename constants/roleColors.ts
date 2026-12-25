// Role color configuration
// Maps role code patterns to their badge colors

export interface RoleColorConfig {
  patterns: string[];
  colors: string;
}

export const ROLE_COLORS: RoleColorConfig[] = [
  {
    patterns: ["SUPER_ADMIN", "SUPERADMIN"],
    colors: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    patterns: ["TECH_LEAD", "TECHNICAL_LEAD", "TL"],
    colors: "bg-cyan-50 text-cyan-700 border-cyan-200",
  },
  {
    patterns: ["ADMIN"],
    colors: "bg-violet-50 text-violet-700 border-violet-200",
  },
  {
    patterns: ["MANAGER", "HEAD"],
    colors: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    patterns: ["EMPLOYEE", "USER"],
    colors: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
];

export const DEFAULT_ROLE_COLOR = "bg-gray-50 text-gray-700 border-gray-200";

export const getRoleBadgeColor = (roleCode: string): string => {
  const code = roleCode.toUpperCase();

  for (const config of ROLE_COLORS) {
    if (config.patterns.some((pattern) => code.includes(pattern))) {
      return config.colors;
    }
  }

  return DEFAULT_ROLE_COLOR;
};
