"use client";

import { useState, useEffect } from "react";
import { History, UserPlus, UserMinus, ArrowRightLeft, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { projectService } from "@/services/projectService";
import { useToast } from "@/components/ui/Toast";
import { PROJECT_MEMBER_ROLE_CONFIG } from "@/constants";
import type { MemberHistoryItem, MemberHistoryAction, ApiErrorResponse } from "@/types";
import { AxiosError } from "axios";

interface ProjectMemberHistoryProps {
  readonly projectId: string;
}

const ACTION_CONFIG: Record<MemberHistoryAction, { label: string; icon: typeof UserPlus; color: string; bgColor: string }> = {
  joined: { label: "Joined", icon: UserPlus, color: "text-green-600", bgColor: "bg-green-100" },
  left: { label: "Left", icon: UserMinus, color: "text-red-600", bgColor: "bg-red-100" },
  allocation_changed: { label: "Allocation Changed", icon: ArrowRightLeft, color: "text-blue-600", bgColor: "bg-blue-100" },
  role_changed: { label: "Role Changed", icon: RefreshCw, color: "text-purple-600", bgColor: "bg-purple-100" },
};

const ALLOCATION_TYPE_LABELS: Record<string, string> = {
  billable: "Billable",
  buffer: "Buffer",
  contract_buffer: "Contract Buffer",
};

function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDate(dateString: string | null): string {
  if (!dateString) return "Present";
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDateTime(dateString);
}

function getActionDescription(item: MemberHistoryItem): string {
  switch (item.action) {
    case "joined":
      return `joined as ${PROJECT_MEMBER_ROLE_CONFIG[item.new_role || ""] || item.new_role} (${ALLOCATION_TYPE_LABELS[item.new_allocation_type || ""] || item.new_allocation_type})`;
    case "left":
      return "was removed from the project";
    case "allocation_changed":
      return `allocation changed from ${ALLOCATION_TYPE_LABELS[item.old_allocation_type || ""] || item.old_allocation_type} to ${ALLOCATION_TYPE_LABELS[item.new_allocation_type || ""] || item.new_allocation_type}`;
    case "role_changed":
      return `role changed from ${PROJECT_MEMBER_ROLE_CONFIG[item.old_role || ""] || item.old_role} to ${PROJECT_MEMBER_ROLE_CONFIG[item.new_role || ""] || item.new_role}`;
    default:
      return "";
  }
}

function HistoryItem({ item, isLast }: { readonly item: MemberHistoryItem; readonly isLast: boolean }) {
  const config = ACTION_CONFIG[item.action] || ACTION_CONFIG.joined;
  const Icon = config.icon;

  return (
    <div className="relative pl-8 pb-4">
      {/* Timeline line */}
      {!isLast && (
        <div className="absolute left-[11px] top-6 bottom-0 w-0.5 bg-gray-200" />
      )}

      {/* Timeline dot */}
      <div className={cn("absolute left-0 top-0.5 w-6 h-6 rounded-full flex items-center justify-center", config.bgColor)}>
        <Icon className={cn("w-3 h-3", config.color)} />
      </div>

      {/* Content */}
      <div>
        <div className="flex items-start gap-2 flex-wrap">
          <span className="text-sm font-medium text-gray-900">{item.user_display_name}</span>
          <span className="text-sm text-gray-600">{getActionDescription(item)}</span>
        </div>
        <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
          <span title={formatDateTime(item.performed_at)}>{formatRelativeTime(item.performed_at)}</span>
          <span className="text-gray-300">|</span>
          <span>by {item.performed_by_name}</span>
        </div>
        <div className="flex items-center gap-1 mt-1 text-xs text-gray-400">
          <span>{formatDate(item.start_date)}</span>
          <span>→</span>
          <span>{formatDate(item.end_date)}</span>
        </div>
        {item.notes && (
          <p className="mt-1 text-xs text-gray-500 italic">{item.notes}</p>
        )}
      </div>
    </div>
  );
}

function HistoryShimmer() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="relative pl-8 pb-4 animate-pulse">
          <div className="absolute left-0 top-0.5 w-6 h-6 rounded-full bg-gray-200" />
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded w-3/4" />
            <div className="h-3 bg-gray-200 rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ProjectMemberHistory({ projectId }: ProjectMemberHistoryProps) {
  const [history, setHistory] = useState<MemberHistoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const toast = useToast();

  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    const fetchHistory = async () => {
      setIsLoading(true);
      try {
        const data = await projectService.getMemberHistory(projectId, { limit: ITEMS_PER_PAGE });
        setHistory(data.history);
        setTotal(data.total);
      } catch (error) {
        const axiosError = error as AxiosError<ApiErrorResponse>;
        const message = axiosError.response?.data?.message || "Failed to load member history";
        toast.error(message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, [projectId, toast]);

  const handleLoadMore = async () => {
    setIsLoadingMore(true);
    try {
      const data = await projectService.getMemberHistory(projectId, {
        limit: ITEMS_PER_PAGE,
        offset: history.length,
      });
      setHistory((prev) => [...prev, ...data.history]);
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to load more history";
      toast.error(message);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const hasMore = history.length < total;

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
        <History className="w-4 h-4 text-gray-500" />
        <h2 className="text-sm font-semibold text-gray-900">Member History</h2>
        {!isLoading && total > 0 && (
          <span className="text-xs text-gray-500">({total} events)</span>
        )}
      </div>

      <div className="p-5">
        {isLoading ? (
          <HistoryShimmer />
        ) : history.length === 0 ? (
          <div className="text-center py-8">
            <History className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-500">No member history yet</p>
          </div>
        ) : (
          <>
            <div className="space-y-0">
              {history.map((item, index) => (
                <HistoryItem
                  key={item.id}
                  item={item}
                  isLast={index === history.length - 1}
                />
              ))}
            </div>

            {hasMore && (
              <button
                onClick={handleLoadMore}
                disabled={isLoadingMore}
                className="mt-4 w-full py-2 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
              >
                {isLoadingMore ? "Loading..." : `Load more (${total - history.length} remaining)`}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
