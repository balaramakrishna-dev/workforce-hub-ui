"use client";

import Table, { Column } from "@/components/ui/Table";
import TableActions from "@/components/ui/TableActions";
import PracticeColorBadge from "./PracticeColorBadge";
import PracticeCodeBadge from "./PracticeCodeBadge";
import PracticeStatusBadge from "./PracticeStatusBadge";
import type { Practice } from "@/types";

interface PracticeListProps {
  readonly practices: Practice[];
  readonly isLoading: boolean;
  readonly onEdit?: (practice: Practice) => void;
  readonly onDelete?: (practice: Practice) => void;
}

export default function PracticeList({
  practices,
  isLoading,
  onEdit,
  onDelete,
}: PracticeListProps) {
  const columns: Column<Practice>[] = [
    {
      key: "color",
      header: "",
      width: "40px",
      render: (_, row) => <PracticeColorBadge color={row.color} />,
    },
    {
      key: "name",
      header: "Name",
      render: (_, row) => (
        <span className="font-medium text-gray-900">{row.name}</span>
      ),
    },
    {
      key: "code",
      header: "Code",
      width: "80px",
      render: (_, row) => <PracticeCodeBadge code={row.code} />,
    },
    {
      key: "practice_head",
      header: "Practice Head",
      render: (_, row) => (
        <span className="text-gray-600">
          {row.practice_head?.display_name || "Not assigned"}
        </span>
      ),
    },
    {
      key: "head_assigner",
      header: "Head Assigned By",
      render: (_, row) => (
        <span className="text-gray-600">
          {row.head_assigner?.display_name || "-"}
        </span>
      ),
    },
    {
      key: "creator",
      header: "Created By",
      render: (_, row) => (
        <span className="text-gray-600">
          {row.creator?.display_name || "-"}
        </span>
      ),
    },
    {
      key: "is_active",
      header: "Status",
      width: "90px",
      render: (_, row) => <PracticeStatusBadge isActive={row.is_active} />,
    },
    {
      key: "actions",
      header: "Actions",
      width: "80px",
      render: (_, row) => (
        <TableActions row={row} onEdit={onEdit} onDelete={onDelete} />
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      data={practices}
      keyExtractor={(row) => row.id}
      isLoading={isLoading}
      emptyMessage="No practices found. Create your first practice."
    />
  );
}
