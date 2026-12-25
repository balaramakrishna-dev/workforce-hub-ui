"use client";

import { Edit2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { MEMBER_BILLING_TYPE_CONFIG } from "@/constants";
import { UserAvatar } from "@/components/employees";

export interface TeamMember {
  id?: string;
  userId?: string;
  role: string;
  name: string;
  email: string;
  jobTitle?: string | null;
  billingType?: string;
  mainPerson?: string;
  startDate?: string;
  endDate?: string | null;
  isActive?: boolean;
  isEditable?: boolean;
}

function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

interface ProjectTeamTableProps {
  readonly members: TeamMember[];
  readonly onEdit?: (member: TeamMember) => void;
  readonly onDelete?: (member: TeamMember) => void;
}

export default function ProjectTeamTable({
  members,
  onEdit,
  onDelete,
}: ProjectTeamTableProps) {
  const hasActions = onEdit || onDelete;

  return (
    <table className="w-full">
      <thead>
        <tr className="border-b border-gray-100">
          <th className="text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider py-3 px-4">
            Name
          </th>
          <th className="text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider py-3 px-4">
            Role
          </th>
          <th className="text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider py-3 px-4">
            Allocation Type
          </th>
          <th className="text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider py-3 px-4 whitespace-nowrap">
            Start Date
          </th>
          <th className="text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider py-3 px-4 whitespace-nowrap">
            End Date
          </th>
          <th className="text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider py-3 px-4">
            Status
          </th>
          {hasActions && (
            <th className="text-right text-[10px] font-semibold text-gray-500 uppercase tracking-wider py-3 px-4">
              Actions
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {members.map((member, index) => {
          const billingBadge = member.billingType
            ? MEMBER_BILLING_TYPE_CONFIG[member.billingType] || { label: member.billingType, color: "bg-gray-50 text-gray-600" }
            : null;

          return (
            <tr
              key={member.id || index}
              className={cn(
                "border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors",
                member.isActive === false && "opacity-60"
              )}
            >
              <td className="py-3 px-4">
                <div className="flex items-center gap-3">
                  <UserAvatar name={member.name} index={index} size="sm" />
                  <div className="min-w-0">
                    <span className="text-sm font-medium text-gray-900 block">
                      {member.name}
                    </span>
                    <span className="text-xs text-gray-500 block truncate">
                      {member.jobTitle || member.email}
                    </span>
                  </div>
                </div>
              </td>
              <td className="py-3 px-4">
                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                  {member.role}
                </span>
              </td>
              <td className="py-3 px-4">
                {billingBadge ? (
                  <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full", billingBadge.color)}>
                    {billingBadge.label}
                  </span>
                ) : (
                  <span className="text-sm text-gray-400">—</span>
                )}
              </td>
              <td className="py-3 px-4">
                <span className="text-sm text-gray-600 whitespace-nowrap">
                  {formatDate(member.startDate)}
                </span>
              </td>
              <td className="py-3 px-4">
                <span className="text-sm text-gray-600 whitespace-nowrap">
                  {formatDate(member.endDate)}
                </span>
              </td>
              <td className="py-3 px-4">
                {member.isActive !== undefined ? (
                  <span className={cn(
                    "text-xs font-medium px-2.5 py-1 rounded-full",
                    member.isActive
                      ? "bg-green-50 text-green-700"
                      : "bg-gray-100 text-gray-600"
                  )}>
                    {member.isActive ? "Active" : "Inactive"}
                  </span>
                ) : (
                  <span className="text-sm text-gray-400">—</span>
                )}
              </td>
              {hasActions && (
                <td className="py-3 px-4">
                  <div className="flex items-center justify-end gap-1">
                    {member.isEditable && onEdit && (
                      <button
                        type="button"
                        onClick={() => onEdit(member)}
                        className={cn(
                          "p-1.5 rounded transition-colors cursor-pointer",
                          "text-gray-400 hover:text-blue-600 hover:bg-blue-50"
                        )}
                        title="Edit Member"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {member.isEditable && onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(member)}
                        className={cn(
                          "p-1.5 rounded transition-colors cursor-pointer",
                          "text-gray-400 hover:text-red-600 hover:bg-red-50"
                        )}
                        title="Remove Member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
