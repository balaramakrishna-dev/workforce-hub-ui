"use client";

import { useState, useEffect } from "react";
import { Search, X } from "lucide-react";
import { Dropdown } from "@/components";
import { VALIDATION } from "@/constants";
import type { ProjectFilters as ProjectFiltersType, ProjectStatus, ProjectPriority } from "@/types";

interface ProjectFiltersProps {
  readonly filters: ProjectFiltersType;
  readonly onFilterChange: (filters: ProjectFiltersType) => void;
  readonly action?: React.ReactNode;
}

const { MIN_LENGTH: MIN_SEARCH_LENGTH, DEBOUNCE_MS } = VALIDATION.SEARCH;

const STATUS_OPTIONS = [
  { value: "", label: "All Status" },
  { value: "active", label: "Active" },
  { value: "on_hold", label: "On Hold" },
  { value: "completed", label: "Completed" },
  { value: "archived", label: "Archived" },
];

const PRIORITY_OPTIONS = [
  { value: "", label: "All Priority" },
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "critical", label: "Critical" },
];

export default function ProjectFilters({
  filters,
  onFilterChange,
  action,
}: ProjectFiltersProps) {
  const [searchValue, setSearchValue] = useState(filters.search || "");

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      const trimmedSearch = searchValue.trim();
      const currentSearch = filters.search || "";

      if (trimmedSearch !== currentSearch) {
        if (trimmedSearch.length === 0 || trimmedSearch.length >= MIN_SEARCH_LENGTH) {
          onFilterChange({ ...filters, search: trimmedSearch || null });
        }
      }
    }, DEBOUNCE_MS);

    return () => clearTimeout(debounceTimer);
  }, [searchValue, filters, onFilterChange]);

  const handleStatusChange = (value: string) => {
    onFilterChange({
      ...filters,
      status: value ? (value as ProjectStatus) : null,
    });
  };

  const handlePriorityChange = (value: string) => {
    onFilterChange({
      ...filters,
      priority: value ? (value as ProjectPriority) : null,
    });
  };

  const handleIncludeInactiveChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ ...filters, include_inactive: e.target.checked });
  };

  const handleIncludeArchivedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ ...filters, include_archived: e.target.checked });
  };

  const clearSearch = () => {
    setSearchValue("");
    onFilterChange({ ...filters, search: null });
  };

  return (
    <div className="flex flex-wrap items-center gap-3 mb-4">
      {/* Search */}
      <div className="relative flex-1 min-w-[200px] max-w-[300px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search projects..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          className="w-full pl-9 pr-8 py-2 text-xs border border-gray-200 rounded-lg bg-white focus:outline-none"
        />
        {searchValue && (
          <button
            onClick={clearSearch}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Status Filter */}
      <Dropdown
        options={STATUS_OPTIONS}
        value={filters.status || ""}
        onChange={handleStatusChange}
        placeholder="All Status"
        triggerClassName="min-w-[120px]"
      />

      {/* Priority Filter */}
      <Dropdown
        options={PRIORITY_OPTIONS}
        value={filters.priority || ""}
        onChange={handlePriorityChange}
        placeholder="All Priority"
        triggerClassName="min-w-[120px]"
      />

      {/* Include Inactive */}
      <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
        <input
          type="checkbox"
          checked={filters.include_inactive || false}
          onChange={handleIncludeInactiveChange}
          className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
        Include inactive
      </label>

      {/* Include Archived */}
      <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
        <input
          type="checkbox"
          checked={filters.include_archived || false}
          onChange={handleIncludeArchivedChange}
          className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
        Include archived
      </label>

      {/* Action Button */}
      {action && <div className="ml-auto">{action}</div>}
    </div>
  );
}
