"use client";

import { useState } from "react";
import { Send, XCircle, RotateCw } from "lucide-react";
import { PageHeader, Table, Button, type Column } from "@/components";
import { UserRoleBadge } from "@/components/employees";
import { useToast } from "@/components/ui/Toast";
import { DEMO_INVITATIONS } from "@/lib/demo/data";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

type Invitation = Omit<(typeof DEMO_INVITATIONS)[number], "status"> & { status: string };

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  expired: "bg-gray-50 text-gray-600 border-gray-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

const fmt = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default function InvitationsPage() {
  const toast = useToast();
  const [invitations, setInvitations] = useState<Invitation[]>(() => DEMO_INVITATIONS.map((i) => ({ ...i })));
  const [email, setEmail] = useState("");

  const update = (id: string, patch: Partial<Invitation>) =>
    setInvitations((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const sendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) {
      toast.error("Enter a valid email address");
      return;
    }
    const sent = new Date();
    const expires = new Date(sent.getTime() + 7 * 86_400_000);
    setInvitations((prev) => [
      { id: `i-${Date.now()}`, email, role: "employee", practice: "—", invited_by: "You", status: "pending", sent: sent.toISOString(), expires: expires.toISOString() },
      ...prev,
    ]);
    setEmail("");
    toast.success(`Invitation sent to ${email}`);
  };

  const columns: Column<Invitation>[] = [
    { key: "email", header: "Email", render: (v) => <span className="font-medium text-gray-900">{v}</span> },
    { key: "role", header: "Role", render: (v) => <UserRoleBadge role={v as UserRole} /> },
    { key: "practice", header: "Practice" },
    { key: "invited_by", header: "Invited by" },
    { key: "sent", header: "Sent", render: (v) => fmt(v) },
    { key: "expires", header: "Expires", render: (v) => fmt(v) },
    {
      key: "status",
      header: "Status",
      render: (v) => (
        <span className={cn("inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium border capitalize", STATUS_STYLES[v])}>{v}</span>
      ),
    },
    {
      key: "actions",
      header: "",
      render: (_, row) =>
        row.status === "pending" || row.status === "expired" ? (
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" leftIcon={<RotateCw className="w-3 h-3" />} onClick={() => { update(row.id, { status: "pending" }); toast.success("Invitation resent"); }}>
              Resend
            </Button>
            {row.status === "pending" && (
              <Button variant="ghost" size="sm" leftIcon={<XCircle className="w-3 h-3" />} onClick={() => { update(row.id, { status: "cancelled" }); toast.success("Invitation cancelled"); }}>
                Cancel
              </Button>
            )}
          </div>
        ) : null,
    },
  ];

  return (
    <div>
      <PageHeader title="Invitations" description="Invite colleagues by email. Links expire after 7 days." />
      <form onSubmit={sendInvite} className="flex gap-2 mb-4 max-w-lg">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@northwind.example"
          className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <Button type="submit" leftIcon={<Send className="w-3.5 h-3.5" />}>Send invite</Button>
      </form>
      <Table columns={columns} data={invitations} keyExtractor={(r) => r.id} emptyMessage="No invitations yet" />
    </div>
  );
}
