"use client";

import { useState, useEffect } from "react";
import { Search, X } from "lucide-react";
import { Dropdown } from "@/components";
import { usePractices } from "@/hooks/usePractices";
import { VALIDATION } from "@/constants";
import type { ResourceTrackingFilters as ResourceTrackingFiltersType, AllocationTypeFilter } from "@/types";

interface ResourceTrackingFiltersProps {
  readonly filters: ResourceTrackingFiltersType;
  readonly onFilterChange: (filters: ResourceTrackingFiltersType) => void;
}

const { MIN_LENGTH: MIN_SEARCH_LENGTH, DEBOUNCE_MS } = VALIDATION.SEARCH;

const ALLOCATION_TYPE_OPTIONS = [
  { value: "", label: "All Types" },
  { value: "billable", label: "Billable" },
  { value: "buffer", label: "Buffer" },
  { value: "contract_buffer", label: "Contract Buffer" },
];

export default function ResourceTrackingFilters({
  filters,
  onFilterChange,
}: ResourceTrackingFiltersProps) {
  const [searchValue, setSearchValue] = useState(filters.search || "");
  const { practices } = usePractices();

  const practiceOptions = [
    { value: "", label: "All Practices" },
    ...practices.map((p) => ({ value: p.id, label: p.code })),
  ];

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      const trimmedSearch = searchValue.trim();
      const currentSearch = filters.search || "";

      if (trimmedSearch !== currentSearch) {
        if (trimmedSearch.length === 0 || trimmedSearch.length >= MIN_SEARCH_LENGTH) {
          onFilterChange({ ...filters, search: trimmedSearch || undefined });
        }
      }
    }, DEBOUNCE_MS);

    return () => clearTimeout(debounceTimer);
  }, [searchValue, filters, onFilterChange]);

  const handlePracticeChange = (value: string) => {
    onFilterChange({
      ...filters,
      practice_id: value || undefined,
    });
  };

  const handleAllocationTypeChange = (value: string) => {
    onFilterChange({
      ...filters,
      allocation_type: value ? (value as AllocationTypeFilter) : undefined,
    });
  };

  const clearSearch = () => {
    setSearchValue("");
    onFilterChange({ ...filters, search: undefined });
  };

  return (
    <div className="flex flex-wrap items-center gap-3 mb-4">
      {/* Search */}
      <div className="relative flex-1 min-w-[200px] max-w-[300px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search resources..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          className="w-full pl-9 pr-8 py-2 text-xs border border-gray-200 rounded-lg bg-white focus:outline-none"
        />
        {searchValue && (
          <button
            type="button"
            onClick={clearSearch}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Practice Filter */}
      <Dropdown
        options={practiceOptions}
        value={filters.practice_id || ""}
        onChange={handlePracticeChange}
        placeholder="All Practices"
        triggerClassName="min-w-[140px]"
      />

      {/* Allocation Type Filter */}
      <Dropdown
        options={ALLOCATION_TYPE_OPTIONS}
        value={filters.allocation_type || ""}
        onChange={handleAllocationTypeChange}
        placeholder="All Types"
        triggerClassName="min-w-[140px]"
      />
    </div>
  );
}
