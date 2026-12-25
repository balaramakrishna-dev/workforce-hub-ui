"use client";

import { useState } from "react";
import { Circle, CheckCircle2, Clock } from "lucide-react";
import { PageHeader } from "@/components";
import { ProjectPriorityBadge } from "@/components/projects";
import { DEMO_TASKS } from "@/lib/demo/data";
import { cn } from "@/lib/utils";
import type { ProjectPriority } from "@/types";

type TaskStatus = "todo" | "in_progress" | "done";

const COLUMNS: Array<{ status: TaskStatus; title: string; icon: React.ElementType; accent: string }> = [
  { status: "todo", title: "To do", icon: Circle, accent: "text-gray-500" },
  { status: "in_progress", title: "In progress", icon: Clock, accent: "text-blue-600" },
  { status: "done", title: "Done", icon: CheckCircle2, accent: "text-emerald-600" },
];

const NEXT_STATUS: Record<TaskStatus, TaskStatus> = { todo: "in_progress", in_progress: "done", done: "todo" };

export default function TasksPage() {
  const [tasks, setTasks] = useState(() => DEMO_TASKS.map((t) => ({ ...t, status: t.status as TaskStatus })));

  const advance = (id: string) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: NEXT_STATUS[t.status] } : t)));

  return (
    <div>
      <PageHeader title="My Tasks" description="Click a task to move it to the next stage." />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {COLUMNS.map((col) => {
          const items = tasks.filter((t) => t.status === col.status);
          return (
            <div key={col.status} className="bg-gray-50 rounded-xl border border-gray-200 p-3">
              <div className="flex items-center gap-2 mb-3 px-1">
                <col.icon className={cn("w-4 h-4", col.accent)} />
                <h2 className="text-sm font-semibold text-gray-800">{col.title}</h2>
                <span className="ml-auto text-xs text-gray-500">{items.length}</span>
              </div>
              <div className="space-y-2">
                {items.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => advance(t.id)}
                    className="w-full text-left bg-white rounded-lg border border-gray-200 p-3 hover:shadow-sm transition-shadow cursor-pointer"
                  >
                    <p className={cn("text-sm font-medium text-gray-900", t.status === "done" && "line-through text-gray-400")}>{t.title}</p>
                    <p className="text-xs text-gray-500 mt-1">{t.project}</p>
                    <div className="flex items-center justify-between mt-2">
                      <ProjectPriorityBadge priority={t.priority as ProjectPriority} />
                      <span className="text-[11px] text-gray-500">
                        Due {new Date(t.due).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </span>
                    </div>
                  </button>
                ))}
                {items.length === 0 && <p className="text-xs text-gray-400 px-1 py-4 text-center">Nothing here</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
