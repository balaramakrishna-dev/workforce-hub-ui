"use client";

import { useState } from "react";
import { Laptop, Smartphone, Monitor } from "lucide-react";
import { PageHeader, Button } from "@/components";
import { useToast } from "@/components/ui/Toast";

const INITIAL_SESSIONS = [
  { id: "s-1", device: "Windows laptop", browser: "Edge 131", ip: "10.0.4.21", location: "Hyderabad", lastActive: "Active now", current: true, icon: Laptop },
  { id: "s-2", device: "iPhone 15", browser: "Safari", ip: "10.0.7.88", location: "Hyderabad", lastActive: "2 hours ago", current: false, icon: Smartphone },
  { id: "s-3", device: "MacBook Pro", browser: "Chrome 131", ip: "10.0.2.14", location: "Bengaluru", lastActive: "3 days ago", current: false, icon: Monitor },
];

export default function SessionsPage() {
  const toast = useToast();
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);

  const revoke = (id: string) => {
    setSessions((s) => s.filter((x) => x.id !== id));
    toast.success("Session signed out");
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="My Sessions"
        description="Devices currently signed in to your account."
        action={
          sessions.length > 1 ? (
            <Button variant="secondary" onClick={() => { setSessions((s) => s.filter((x) => x.current)); toast.success("Signed out of all other sessions"); }}>
              Sign out other sessions
            </Button>
          ) : null
        }
      />
      <ul className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
        {sessions.map((s) => (
          <li key={s.id} className="flex items-center gap-4 px-4 py-3">
            <s.icon className="w-5 h-5 text-gray-500" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900">
                {s.device} · {s.browser}
                {s.current && <span className="ml-2 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">This device</span>}
              </p>
              <p className="text-xs text-gray-500">{s.location} · {s.ip} · {s.lastActive}</p>
            </div>
            {!s.current && <Button variant="ghost" size="sm" onClick={() => revoke(s.id)}>Sign out</Button>}
          </li>
        ))}
      </ul>
    </div>
  );
}
