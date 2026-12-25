"use client";

import { useState, useEffect } from "react";
import { Search, X } from "lucide-react";
import { VALIDATION } from "@/constants";
import type { ClientFilters as ClientFiltersType } from "@/services/clientService";

interface ClientFiltersProps {
  readonly filters: ClientFiltersType;
  readonly onFilterChange: (filters: ClientFiltersType) => void;
  readonly action?: React.ReactNode;
}

const { MIN_LENGTH: MIN_SEARCH_LENGTH, DEBOUNCE_MS } = VALIDATION.SEARCH;

export default function ClientFilters({ filters, onFilterChange, action }: ClientFiltersProps) {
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

  const handleIncludeInactiveChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ ...filters, include_inactive: e.target.checked });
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
          placeholder="Search by name or location..."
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

      {/* Action Button */}
      {action && <div className="ml-auto">{action}</div>}
    </div>
  );
}
