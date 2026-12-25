"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Search, X, ChevronDown, User, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { userService } from "@/services/userService";
import type { UserListItem } from "@/types";

interface SearchableUserSelectProps {
  readonly value: string;
  readonly onChange: (email: string) => void;
  readonly label?: string;
  readonly placeholder?: string;
  readonly error?: string;
  readonly disabled?: boolean;
  readonly optional?: boolean;
}

// Simple email validation
const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export default function SearchableUserSelect({
  value,
  onChange,
  label,
  placeholder = "Search by email...",
  error,
  disabled = false,
  optional = false,
}: SearchableUserSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserListItem | null>(null);
  const [manualEmail, setManualEmail] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Fetch users based on search
  const fetchUsers = useCallback(async (searchTerm: string) => {
    setIsLoading(true);
    try {
      const result = await userService.getAll({ search: searchTerm || undefined });
      setUsers(result);
    } catch {
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Debounced search
  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      fetchUsers(search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search, isOpen, fetchUsers]);

  // Find selected user when value changes
  useEffect(() => {
    if (value && !selectedUser && !manualEmail) {
      userService.getAll({ search: value }).then((result) => {
        const user = result.find((u) => u.email === value);
        if (user) {
          setSelectedUser(user);
          setManualEmail(null);
        } else {
          // Value exists but no user found - it's a manual email
          setManualEmail(value);
        }
      });
    } else if (!value) {
      setSelectedUser(null);
      setManualEmail(null);
    }
  }, [value, selectedUser, manualEmail]);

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

  const handleSelect = (user: UserListItem) => {
    setSelectedUser(user);
    setManualEmail(null);
    onChange(user.email);
    setIsOpen(false);
    setSearch("");
  };

  const handleManualEmailSelect = () => {
    if (search && isValidEmail(search)) {
      setSelectedUser(null);
      setManualEmail(search);
      onChange(search);
      setIsOpen(false);
      setSearch("");
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedUser(null);
    setManualEmail(null);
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
          {selectedUser ? (
            <div className="flex items-center gap-1.5 flex-1 min-w-0">
              <div className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                <User className="w-3 h-3 text-gray-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs text-gray-900 truncate">{selectedUser.display_name}</div>
                <div className="text-[10px] text-gray-500 truncate">{selectedUser.email}</div>
              </div>
            </div>
          ) : manualEmail ? (
            <div className="flex items-center gap-1.5 flex-1 min-w-0">
              <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <Mail className="w-3 h-3 text-blue-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs text-gray-900 truncate">{manualEmail}</div>
                <div className="text-[10px] text-gray-500 truncate">Manual entry</div>
              </div>
            </div>
          ) : (
            <span className="text-gray-500">{placeholder}</span>
          )}
          <div className="flex items-center gap-0.5 flex-shrink-0">
            {(selectedUser || manualEmail) && !disabled && (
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
                placeholder="Search by name or email..."
                className="w-full pl-6 pr-2 py-1 text-xs border border-gray-200 rounded-md focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Options */}
          <div className="max-h-40 overflow-y-auto">
            {isLoading ? (
              <div className="px-2 py-3 text-center text-xs text-gray-500">
                Loading...
              </div>
            ) : (
              <>
                {/* Manual email entry option */}
                {search && isValidEmail(search) && !users.some(u => u.email.toLowerCase() === search.toLowerCase()) && (
                  <button
                    type="button"
                    onClick={handleManualEmailSelect}
                    className={cn(
                      "w-full flex items-center gap-1.5 px-2 py-1.5 text-left transition-colors",
                      "hover:bg-blue-50 cursor-pointer border-b border-gray-100"
                    )}
                  >
                    <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                      <Mail className="w-3 h-3 text-blue-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-gray-900 truncate">Use &quot;{search}&quot;</div>
                      <div className="text-[10px] text-gray-500 truncate">Add email manually</div>
                    </div>
                  </button>
                )}

                {/* User list */}
                {users.length === 0 ? (
                  <div className="px-2 py-3 text-center text-xs text-gray-500">
                    {search ? (isValidEmail(search) ? "No users found - use email above" : "No users found") : "Type to search users"}
                  </div>
                ) : (
                  users.map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => handleSelect(user)}
                      className={cn(
                        "w-full flex items-center gap-1.5 px-2 py-1.5 text-left transition-colors",
                        "hover:bg-gray-50 cursor-pointer",
                        user.email === value && "bg-blue-50"
                      )}
                    >
                      <div className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                        <User className="w-3 h-3 text-gray-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-gray-900 truncate">{user.display_name}</div>
                        <div className="text-[10px] text-gray-500 truncate">{user.email}</div>
                      </div>
                    </button>
                  ))
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
