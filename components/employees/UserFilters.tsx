"use client";

import { useState, useEffect } from "react";
import { Search, X } from "lucide-react";
import { Dropdown } from "@/components";
import { VALIDATION } from "@/constants";
import type { UserFilters as UserFiltersType } from "@/services/userService";

interface UserFiltersProps {
  readonly filters: UserFiltersType;
  readonly onFilterChange: (filters: UserFiltersType) => void;
  readonly action?: React.ReactNode;
}

const ROLE_OPTIONS = [
  { value: "", label: "All Roles" },
  { value: "super_admin", label: "Super Admin" },
  { value: "practice_head", label: "Practice Head" },
  { value: "employee", label: "Employee" },
];

const { MIN_LENGTH: MIN_SEARCH_LENGTH, DEBOUNCE_MS } = VALIDATION.SEARCH;

export default function UserFilters({ filters, onFilterChange, action }: UserFiltersProps) {
  const [searchValue, setSearchValue] = useState(filters.search || "");

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      const trimmedSearch = searchValue.trim();
      const currentSearch = filters.search || "";

      // Only trigger search if:
      // 1. Search is cleared (empty string)
      // 2. Search has at least MIN_SEARCH_LENGTH characters
      if (trimmedSearch !== currentSearch) {
        if (trimmedSearch.length === 0 || trimmedSearch.length >= MIN_SEARCH_LENGTH) {
          onFilterChange({ ...filters, search: trimmedSearch || null });
        }
      }
    }, DEBOUNCE_MS);

    return () => clearTimeout(debounceTimer);
  }, [searchValue, filters, onFilterChange]);

  const handleRoleChange = (value: string) => {
    onFilterChange({ ...filters, role: value || null });
  };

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
          placeholder="Search (min 3 characters)..."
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

      {/* Role Filter */}
      <Dropdown
        options={ROLE_OPTIONS}
        value={filters.role || ""}
        onChange={handleRoleChange}
        triggerClassName="min-w-[140px]"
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

      {/* Action Button */}
      {action && <div className="ml-auto">{action}</div>}
    </div>
  );
}
