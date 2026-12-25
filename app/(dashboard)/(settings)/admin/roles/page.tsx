"use client";

import { Check, Minus } from "lucide-react";
import { PageHeader } from "@/components";
import { UserRoleBadge } from "@/components/employees";
import type { UserRole } from "@/types";

const ROLES: Array<{ role: UserRole; description: string }> = [
  { role: "super_admin", description: "Full access, including practices, clients, applications and role management" },
  { role: "admin", description: "Manages projects and people across all practices" },
  { role: "practice_head", description: "Owns a practice: its people and its projects" },
  { role: "technical_manager", description: "Manages project teams and allocations" },
  { role: "employee", description: "Views own profile, projects and the team directory" },
];

const PERMISSIONS: Array<{ label: string; roles: UserRole[] }> = [
  { label: "View projects & team directory", roles: ["super_admin", "admin", "practice_head", "technical_manager", "employee"] },
  { label: "Create & edit projects", roles: ["super_admin", "admin", "practice_head"] },
  { label: "Manage project members", roles: ["super_admin", "admin", "practice_head", "technical_manager"] },
  { label: "Resource tracking", roles: ["super_admin", "admin", "practice_head", "technical_manager"] },
  { label: "Manage practices & practice heads", roles: ["super_admin"] },
  { label: "Manage clients", roles: ["super_admin"] },
  { label: "Invite users & change roles", roles: ["super_admin"] },
  { label: "Register applications & API keys", roles: ["super_admin"] },
];

export default function RoleManagementPage() {
  return (
    <div>
      <PageHeader title="Role Management" description="System roles and what each one can do." />

      <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-3 mb-6">
        {ROLES.map((r) => (
          <div key={r.role} className="bg-white rounded-xl border border-gray-200 p-3">
            <UserRoleBadge role={r.role} />
            <p className="text-xs text-gray-600 mt-2">{r.description}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-600">Permission</th>
              {ROLES.map((r) => (
                <th key={r.role} className="px-3 py-2.5 text-xs font-semibold text-gray-600 capitalize whitespace-nowrap">
                  {r.role.replace("_", " ")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {PERMISSIONS.map((p) => (
              <tr key={p.label}>
                <td className="px-4 py-2.5 text-gray-800">{p.label}</td>
                {ROLES.map((r) => (
                  <td key={r.role} className="px-3 py-2.5 text-center">
                    {p.roles.includes(r.role) ? (
                      <Check className="w-4 h-4 text-emerald-600 inline" aria-label="Allowed" />
                    ) : (
                      <Minus className="w-4 h-4 text-gray-300 inline" aria-label="Not allowed" />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
