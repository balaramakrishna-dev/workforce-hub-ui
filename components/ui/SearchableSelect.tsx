"use client";

import { useState, useRef, useEffect } from "react";
import { Search, X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  subLabel?: string;
}

interface SearchableSelectProps {
  readonly options: SelectOption[];
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly label?: string;
  readonly placeholder?: string;
  readonly searchPlaceholder?: string;
  readonly error?: string;
  readonly disabled?: boolean;
  readonly optional?: boolean;
  readonly isLoading?: boolean;
  readonly onSearch?: (search: string) => void;
  readonly emptyMessage?: string;
}

export default function SearchableSelect({
  options,
  value,
  onChange,
  label,
  placeholder = "Select...",
  searchPlaceholder = "Search...",
  error,
  disabled = false,
  optional = false,
  isLoading = false,
  onSearch,
  emptyMessage = "No options available",
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  // Filter options locally if no onSearch provided
  const filteredOptions = onSearch
    ? options
    : options.filter(
        (opt) =>
          opt.label.toLowerCase().includes(search.toLowerCase()) ||
          opt.subLabel?.toLowerCase().includes(search.toLowerCase())
      );

  // Debounced search for external search
  useEffect(() => {
    if (!isOpen || !onSearch) return;

    const timer = setTimeout(() => {
      onSearch(search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search, isOpen, onSearch]);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearch("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        setSearch("");
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }
  }, [isOpen]);

  const handleOpen = () => {
    if (!disabled) {
      setIsOpen(true);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  };

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
    setSearch("");
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
  };

  return (
    <div ref={containerRef}>
      {label && (
        <label className="block text-xs font-medium text-gray-700 mb-1">
          {label}
          {optional && <span className="text-gray-400 ml-1">(optional)</span>}
        </label>
      )}

      <div className="relative">
        {/* Trigger */}
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          onClick={handleOpen}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleOpen();
            }
          }}
          className={cn(
            "w-full flex items-center justify-between gap-1.5 px-2.5 py-1.5 text-xs border rounded-md bg-white transition-colors text-left",
            "focus:outline-none focus:border-blue-500",
            error ? "border-red-500" : "border-gray-300",
            disabled ? "opacity-50 cursor-not-allowed bg-gray-50" : "cursor-pointer"
          )}
        >
          {selectedOption ? (
            <div className="flex-1 min-w-0">
              <div className="text-xs text-gray-900 truncate">{selectedOption.label}</div>
              {selectedOption.subLabel && (
                <div className="text-[10px] text-gray-500 truncate">{selectedOption.subLabel}</div>
              )}
            </div>
          ) : (
            <span className="text-gray-500">{placeholder}</span>
          )}
          <div className="flex items-center gap-0.5 flex-shrink-0">
            {selectedOption && !disabled && (
              <span
                role="button"
                tabIndex={0}
                onClick={handleClear}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleClear(e as unknown as React.MouseEvent);
                  }
                }}
                className="p-0.5 hover:bg-gray-100 rounded transition-colors cursor-pointer"
              >
                <X className="w-3 h-3 text-gray-400" />
              </span>
            )}
            <ChevronDown
              className={cn(
                "w-3 h-3 text-gray-400 transition-transform duration-200",
                isOpen && "rotate-180"
              )}
            />
          </div>
        </div>

        {/* Dropdown */}
        <div
          className={cn(
            "absolute z-50 mt-1 w-full rounded-md border border-gray-200 bg-white shadow-lg",
            "transition-all duration-200 ease-in-out origin-top",
            isOpen
              ? "opacity-100 scale-100 translate-y-0 visible"
              : "opacity-0 scale-95 -translate-y-1 invisible pointer-events-none"
          )}
        >
          {/* Search Input */}
          <div className="p-1.5 border-b border-gray-100">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400" />
              <input
                ref={inputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-6 pr-2 py-1 text-xs border border-gray-200 rounded-md focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Options */}
          <div className="max-h-40 overflow-y-auto">
            {isLoading ? (
              <div className="px-2 py-3 text-center text-xs text-gray-500">Loading...</div>
            ) : filteredOptions.length === 0 ? (
              <div className="px-2 py-3 text-center text-xs text-gray-500">{emptyMessage}</div>
            ) : (
              filteredOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleSelect(option.value)}
                  className={cn(
                    "w-full flex flex-col px-2 py-1.5 text-left transition-colors",
                    "hover:bg-gray-50 cursor-pointer",
                    option.value === value && "bg-blue-50"
                  )}
                >
                  <span className="text-xs text-gray-900 truncate">{option.label}</span>
                  {option.subLabel && (
                    <span className="text-[10px] text-gray-500 truncate">{option.subLabel}</span>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
