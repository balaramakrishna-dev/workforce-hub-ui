"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { Search, X, ChevronDown } from "lucide-react";
import { userService } from "@/services/userService";
import type { UserListItem } from "@/types";
import { cn } from "@/lib/utils";

interface MultiSelectUserDropdownProps {
  readonly value: string[];
  readonly onChange: (emails: string[]) => void;
  readonly label: string;
  readonly placeholder?: string;
  readonly error?: string;
}

interface MultiSelectUserDropdownPropsExtended extends MultiSelectUserDropdownProps {
  readonly initialUserData?: Map<string, string>; // Map of email -> display_name for initial values
  readonly allowedPracticeCode?: string | null; // Allow users from this practice code (for edit mode)
}

export default function MultiSelectUserDropdown({
  value,
  onChange,
  label,
  placeholder = "Select users...",
  error,
  initialUserData,
  allowedPracticeCode,
}: MultiSelectUserDropdownPropsExtended) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listItemRefs = useRef<Map<number, HTMLButtonElement>>(new Map());

  // Scroll focused item into view when focusedIndex changes
  useEffect(() => {
    if (focusedIndex >= 0) {
      const focusedElement = listItemRefs.current.get(focusedIndex);
      focusedElement?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [focusedIndex]);

  // Ensure value is always a valid array with no null/undefined items
  // Use useMemo to prevent recalculation on every render
  const safeValue = useMemo(
    () =>
      (value || []).filter(
        (email): email is string =>
          email !== null && email !== undefined && email.trim() !== ""
      ),
    [value]
  );

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300); // 300ms debounce delay

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch users when dropdown opens or debounced search term changes
  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoading(true);
      try {
        const response = await userService.getUnassigned({ search: debouncedSearchTerm || undefined });
        setUsers(response.users);
        // Reset focused index when results change
        setFocusedIndex(-1);
      } catch (error) {
        console.error("Failed to fetch unassigned users:", error);
        setUsers([]);
      } finally {
        setIsLoading(false);
      }
    };

    if (isOpen) {
      fetchUsers();
    }
  }, [isOpen, debouncedSearchTerm]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleToggleUser = (email: string) => {
    if (safeValue.includes(email)) {
      onChange(safeValue.filter((e) => e !== email));
    } else {
      onChange([...safeValue, email]);
      // Clear search input after selecting a user
      setSearchTerm("");
      // Reset focused index
      setFocusedIndex(-1);
    }
    // Keep focus on search input
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 0);
  };

  const handleRemoveUser = (email: string) => {
    onChange(safeValue.filter((e) => e !== email));
  };

  // Store selected user data to display chips even when dropdown is closed
  // Initialize with initialUserData if provided
  const [selectedUserData, setSelectedUserData] = useState<Map<string, string>>(
    () => initialUserData || new Map()
  );

  // Update selected user data when users are fetched
  useEffect(() => {
    if (users.length > 0) {
      setSelectedUserData((prev) => {
        const newMap = new Map(prev);
        let hasChanges = false;

        users.forEach((user) => {
          if (safeValue.includes(user.email) && !prev.has(user.email)) {
            newMap.set(user.email, user.display_name);
            hasChanges = true;
          }
        });

        // Only update state if there are actual changes
        return hasChanges ? newMap : prev;
      });
    }
  }, [users, safeValue]);

  return (
    <div className="w-full">
      <label className="block text-xs font-medium text-gray-700 mb-1.5">
        {label}
      </label>

      <div ref={dropdownRef} className="relative">
        <div
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "w-full min-h-[38px] px-3 py-2 text-left text-xs border rounded-lg bg-white transition-colors cursor-pointer",
            "flex items-center justify-between gap-2",
            error ? "border-red-300 focus:ring-red-500" : "border-gray-300 focus:ring-blue-500",
            "focus:outline-none focus:ring-1"
          )}
          tabIndex={0}
          role="button"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <div className="flex-1 flex flex-wrap gap-1 max-h-24 overflow-y-auto">
            {safeValue.length === 0 ? (
              <span className="text-gray-400">{placeholder}</span>
            ) : (
              safeValue
                .filter((email) => email) // Extra safety check
                .map((email) => (
                  <span
                    key={email}
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs"
                  >
                    {selectedUserData.get(email) || email}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveUser(email);
                      }}
                      className="hover:text-blue-900"
                      aria-label={`Remove ${selectedUserData.get(email) || email}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))
            )}
          </div>
          <ChevronDown
            className={cn("w-4 h-4 text-gray-400 transition-transform", isOpen && "transform rotate-180")}
          />
        </div>

        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-hidden">
            <div className="p-2 border-b border-gray-200">
              <div className="relative">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => {
                    // Calculate available users for navigation
                    const availableUsers = users.filter((user) => {
                      if (!user || !user.email) return false;
                      if (safeValue.includes(user.email)) return false;
                      if (user.practice_code) {
                        return allowedPracticeCode !== undefined && user.practice_code === allowedPracticeCode;
                      }
                      return true;
                    });

                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setFocusedIndex((prev) =>
                        prev < availableUsers.length - 1 ? prev + 1 : prev
                      );
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setFocusedIndex((prev) => (prev > 0 ? prev - 1 : -1));
                    } else if (e.key === "Enter" && focusedIndex >= 0 && focusedIndex < availableUsers.length) {
                      e.preventDefault();
                      const selectedUser = availableUsers[focusedIndex];
                      if (selectedUser) {
                        handleToggleUser(selectedUser.email);
                      }
                    } else if (e.key === "Escape") {
                      e.preventDefault();
                      setIsOpen(false);
                      setFocusedIndex(-1);
                    }
                  }}
                  placeholder="Search by name or email..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  autoFocus
                />
              </div>
            </div>

            <div className="max-h-48 overflow-y-auto">
              {isLoading ? (
                <div className="px-3 py-2 text-xs text-gray-500 text-center">Loading...</div>
              ) : users.length === 0 ? (
                <div className="px-3 py-2 text-xs text-gray-500 text-center">No users found</div>
              ) : (
                (() => {
                  // Filter out users who are:
                  // 1. Already selected
                  // 2. Assigned to another practice (unless allowedPracticeCode matches)
                  // 3. Invalid user objects
                  const availableUsers = users.filter((user) => {
                    if (!user || !user.email) return false;
                    if (safeValue.includes(user.email)) return false;

                    // If user has a practice_code, only show them if it matches allowedPracticeCode
                    // or if they have no practice_code (truly unassigned)
                    if (user.practice_code) {
                      return allowedPracticeCode !== undefined && user.practice_code === allowedPracticeCode;
                    }

                    return true; // User has no practice_code, so they're unassigned
                  });

                  if (availableUsers.length === 0) {
                    return <div className="px-3 py-2 text-xs text-gray-500 text-center">No more users available</div>;
                  }

                  return availableUsers.map((user, index) => (
                    <button
                      key={user.email}
                      type="button"
                      ref={(el) => {
                        if (el) {
                          listItemRefs.current.set(index, el);
                        } else {
                          listItemRefs.current.delete(index);
                        }
                      }}
                      onClick={() => handleToggleUser(user.email)}
                      className={cn(
                        "w-full px-3 py-2 text-left text-xs transition-colors",
                        "flex items-center justify-between gap-2",
                        index === focusedIndex
                          ? "bg-blue-50 text-blue-900"
                          : "hover:bg-gray-50"
                      )}
                    >
                      <div className="flex-1 min-w-0">
                        <p className={cn(
                          "font-medium truncate",
                          index === focusedIndex ? "text-blue-900" : "text-gray-900"
                        )}>
                          {user.display_name}
                        </p>
                        <p className={cn(
                          "truncate",
                          index === focusedIndex ? "text-blue-700" : "text-gray-500"
                        )}>
                          {user.email}
                        </p>
                      </div>
                    </button>
                  ));
                })()
              )}
            </div>
          </div>
        )}
      </div>

      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
