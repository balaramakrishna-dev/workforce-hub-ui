"use client";

import { useState, useEffect, useCallback } from "react";
import { Users } from "lucide-react";
import { ResourceTrackingTable, ResourceTrackingFilters } from "@/components/resource-tracking";
import { resourceTrackingService } from "@/services/resourceTrackingService";
import { useToast } from "@/components/ui/Toast";
import type { ResourceItem, ResourceTrackingFilters as ResourceTrackingFiltersType, ApiErrorResponse } from "@/types";
import { AxiosError } from "axios";

const DEFAULT_PAGE_SIZE = 10;

export default function ResourceTrackingPage() {
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [filters, setFilters] = useState<ResourceTrackingFiltersType>({
    include_unassigned: true,
  });
  const toast = useToast();

  const fetchResources = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await resourceTrackingService.getAll({
        ...filters,
        page: currentPage,
        page_size: pageSize,
      });
      setResources(data.resources);
      setTotalCount(data.total);
      setTotalPages(data.total_pages);
      setHasNext(data.has_next);
      setHasPrevious(data.has_previous);
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message =
        axiosError.response?.data?.message || "Failed to load resources";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, filters, toast]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
  };

  const handleFilterChange = (newFilters: ResourceTrackingFiltersType) => {
    setFilters({ ...newFilters, include_unassigned: true });
    setCurrentPage(1);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Resource Tracking</h1>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg">
          <Users className="w-4 h-4" />
          <span className="text-sm font-medium">{totalCount} Resources</span>
        </div>
      </div>

      {/* Filters */}
      <ResourceTrackingFilters
        filters={filters}
        onFilterChange={handleFilterChange}
      />

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <ResourceTrackingTable
          resources={resources}
          isLoading={isLoading}
          pagination={{
            currentPage,
            totalPages,
            totalCount,
            pageSize,
            hasNext,
            hasPrevious,
          }}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>
    </div>
  );
}
