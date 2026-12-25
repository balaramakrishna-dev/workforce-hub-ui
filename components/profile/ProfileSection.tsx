"use client";

import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";

interface ProfileField {
  label: string;
  value: string | null | undefined;
  icon?: LucideIcon;
  customRender?: ReactNode;
}

interface ProfileSectionProps {
  readonly title: string;
  readonly icon: LucideIcon;
  readonly fields: ProfileField[];
}

export default function ProfileSection({ title, icon: Icon, fields }: ProfileSectionProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-gray-500" />
          <h3 className="text-responsive-xs font-noraml text-gray-900">{title}</h3>
        </div>
      </div>
      <div className="divide-y divide-gray-100">
        {fields.map((field, index) => (
          <div key={index} className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {field.icon && <field.icon className="w-3.5 h-3.5 text-gray-400" />}
              <span className="text-responsive-xs text-gray-500">{field.label}</span>
            </div>
            {field.customRender ? (
              field.customRender
            ) : (
              <span className="text-responsive-xs text-gray-800 font-normal">
                {field.value || <span className="text-gray-400 font-normal">Not set</span>}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
