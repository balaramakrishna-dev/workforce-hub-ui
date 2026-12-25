"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Layers, Users, TrendingUp, Coffee, CheckSquare, ArrowRight } from "lucide-react";
import { ProjectStatCard, ProjectStatusBadge, ProjectPriorityBadge } from "@/components/projects";
import { projectService } from "@/services/projectService";
import { userService } from "@/services/userService";
import { resourceTrackingService } from "@/services/resourceTrackingService";
import { useAuth } from "@/context/AuthContext";
import { DEMO_TASKS } from "@/lib/demo/data";
import type { ProjectListItem, ResourceItem } from "@/types";

interface Stats {
  projects: ProjectListItem[];
  activeUsers: number;
  resources: ResourceItem[];
}

const ALLOCATION_BARS = [
  { key: "billable_count", label: "Billable", color: "bg-emerald-500" },
  { key: "buffer_count", label: "Buffer", color: "bg-amber-500" },
  { key: "contract_buffer_count", label: "Contract buffer", color: "bg-purple-500" },
] as const;

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    Promise.all([
      projectService.getAll(),
      userService.getAll(),
      resourceTrackingService.getAll({ include_unassigned: true, page_size: 500 }),
    ])
      .then(([projects, users, tracking]) => setStats({ projects, activeUsers: users.length, resources: tracking.resources }))
      .catch(() => setStats({ projects: [], activeUsers: 0, resources: [] }));
  }, []);

  const activeProjects = stats?.projects.filter((p) => p.status === "active") ?? [];
  const activeResources = stats?.resources.filter((r) => r.is_active) ?? [];
  const bench = activeResources.filter((r) => r.total_allocations === 0).length;
  const billablePeople = activeResources.filter((r) => r.billable_count > 0).length;
  const utilisation = activeResources.length ? Math.round((billablePeople / activeResources.length) * 100) : 0;
  const totals = ALLOCATION_BARS.map((b) => ({
    ...b,
    value: stats?.resources.reduce((sum, r) => sum + r[b.key], 0) ?? 0,
  }));
  const totalAllocations = totals.reduce((s, t) => s + t.value, 0) || 1;
  const openTasks = DEMO_TASKS.filter((t) => t.status !== "done");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">
          Welcome back{user?.given_name ? `, ${user.given_name}` : ""} 👋
        </h1>
        <p className="text-sm text-gray-500 mt-1">Here&apos;s what is happening across your projects and people.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <ProjectStatCard icon={Layers} label="Active projects" value={stats ? String(activeProjects.length) : "—"} subValue={stats ? `${stats.projects.length} total` : undefined} iconBg="bg-blue-50 text-blue-600" />
        <ProjectStatCard icon={Users} label="Active employees" value={stats ? String(stats.activeUsers) : "—"} subValue="Synced from directory" iconBg="bg-purple-50 text-purple-600" />
        <ProjectStatCard icon={TrendingUp} label="Billable utilisation" value={stats ? `${utilisation}%` : "—"} subValue={stats ? `${billablePeople} people billable` : undefined} iconBg="bg-emerald-50 text-emerald-600" />
        <ProjectStatCard icon={Coffee} label="On bench" value={stats ? String(bench) : "—"} subValue="No active allocation" iconBg="bg-amber-50 text-amber-600" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-200">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">Active projects</h2>
            <Link href="/all-projects" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <ul className="divide-y divide-gray-100">
            {activeProjects.slice(0, 6).map((p) => (
              <li key={p.id}>
                <Link href={`/all-projects/projects/${p.id}`} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                    <p className="text-xs text-gray-500">{p.code} · {p.client_name || "Internal"} · {p.member_count} members</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <ProjectPriorityBadge priority={p.priority} />
                    <ProjectStatusBadge status={p.status} />
                  </div>
                </Link>
              </li>
            ))}
            {!stats && <li className="px-4 py-6 text-sm text-gray-400">Loading…</li>}
          </ul>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">Allocation mix</h2>
            <div className="flex h-3 rounded-full overflow-hidden bg-gray-100 mb-3">
              {totals.map((t) => (
                <div key={t.key} className={t.color} style={{ width: `${(t.value / totalAllocations) * 100}%` }} />
              ))}
            </div>
            <ul className="space-y-1.5">
              {totals.map((t) => (
                <li key={t.key} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-gray-600">
                    <span className={`w-2.5 h-2.5 rounded-full ${t.color}`} /> {t.label}
                  </span>
                  <span className="font-medium text-gray-900">{t.value}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-xl border border-gray-200">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-900">My open tasks</h2>
              <Link href="/tasks" className="text-xs text-blue-600 hover:underline">All tasks</Link>
            </div>
            <ul className="divide-y divide-gray-100">
              {openTasks.slice(0, 4).map((t) => (
                <li key={t.id} className="flex items-start gap-2 px-4 py-2.5">
                  <CheckSquare className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-gray-800 truncate">{t.title}</p>
                    <p className="text-[11px] text-gray-500">Due {new Date(t.due).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
