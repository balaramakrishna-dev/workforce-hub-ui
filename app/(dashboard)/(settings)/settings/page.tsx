"use client";

import { useState } from "react";
import { PageHeader, Button } from "@/components";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

const NOTIFICATION_SETTINGS = [
  { key: "invites", label: "Invitation updates", description: "When someone accepts or lets an invitation expire" },
  { key: "allocations", label: "Allocation changes", description: "When you are added to, moved within or released from a project" },
  { key: "roles", label: "Role changes", description: "When your system or application role changes" },
  { key: "digest", label: "Weekly utilisation digest", description: "Monday summary of billable and bench numbers" },
] as const;

function Toggle({ checked, onChange, label }: { readonly checked: boolean; readonly onChange: () => void; readonly label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn("relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer", checked ? "bg-blue-600" : "bg-gray-300")}
    >
      <span className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform", checked ? "translate-x-4" : "translate-x-0.5")} />
    </button>
  );
}

export default function SettingsPage() {
  const toast = useToast();
  const [notifications, setNotifications] = useState<Record<string, boolean>>({ invites: true, allocations: true, roles: true, digest: false });
  const [pageSize, setPageSize] = useState("10");
  const [dateFormat, setDateFormat] = useState("MMM d, yyyy");

  return (
    <div className="max-w-3xl">
      <PageHeader title="Settings" description="Personal preferences for notifications and display." />

      <section className="bg-white rounded-xl border border-gray-200 mb-6">
        <h2 className="px-4 py-3 border-b border-gray-100 text-sm font-semibold text-gray-900">Email notifications</h2>
        <ul className="divide-y divide-gray-100">
          {NOTIFICATION_SETTINGS.map((s) => (
            <li key={s.key} className="flex items-center justify-between gap-4 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-gray-800">{s.label}</p>
                <p className="text-xs text-gray-500">{s.description}</p>
              </div>
              <Toggle label={s.label} checked={notifications[s.key]} onChange={() => setNotifications((n) => ({ ...n, [s.key]: !n[s.key] }))} />
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-white rounded-xl border border-gray-200 mb-6">
        <h2 className="px-4 py-3 border-b border-gray-100 text-sm font-semibold text-gray-900">Display</h2>
        <div className="grid sm:grid-cols-2 gap-4 p-4">
          <label className="text-sm text-gray-700">
            Rows per page
            <select value={pageSize} onChange={(e) => setPageSize(e.target.value)} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm">
              {["10", "20", "50"].map((v) => <option key={v}>{v}</option>)}
            </select>
          </label>
          <label className="text-sm text-gray-700">
            Date format
            <select value={dateFormat} onChange={(e) => setDateFormat(e.target.value)} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm">
              {["MMM d, yyyy", "dd/MM/yyyy", "yyyy-MM-dd"].map((v) => <option key={v}>{v}</option>)}
            </select>
          </label>
        </div>
      </section>

      <Button onClick={() => toast.success("Settings saved")}>Save changes</Button>
    </div>
  );
}
