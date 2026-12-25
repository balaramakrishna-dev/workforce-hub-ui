"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { Shield, X } from "lucide-react";
import { Button, Dropdown } from "@/components";
import { ROLE_OPTIONS } from "@/constants";
import type { UserListItem, UserRole } from "@/types";

interface ChangeRoleDialogProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onConfirm: (role: UserRole) => void;
  readonly user: UserListItem | null;
  readonly isLoading?: boolean;
}

export default function ChangeRoleDialog({
  isOpen,
  onClose,
  onConfirm,
  user,
  isLoading = false,
}: ChangeRoleDialogProps) {
  const [isVisible, setIsVisible] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const [selectedRole, setSelectedRole] = React.useState<UserRole | "">("");

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (isOpen && user) {
      setSelectedRole(user.user_role);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsVisible(true);
        });
      });
    } else {
      setIsVisible(false);
    }
  }, [isOpen, user]);

  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isLoading) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, isLoading, onClose]);

  const handleConfirm = () => {
    if (selectedRole) {
      onConfirm(selectedRole as UserRole);
    }
  };

  if (!mounted || !isOpen || !user) return null;

  const dialog = (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center p-4",
        "transition-opacity duration-200",
        isVisible ? "opacity-100" : "opacity-0"
      )}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={isLoading ? undefined : onClose}
      />

      {/* Dialog */}
      <div
        className={cn(
          "relative bg-white rounded-lg shadow-xl w-full max-w-sm",
          "transform transition-all duration-200",
          isVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
        )}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          className="absolute top-3 right-3 p-1 rounded hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600 disabled:opacity-50"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-5">
          {/* Icon */}
          <div className="w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-4 bg-purple-100">
            <Shield className="w-5 h-5 text-purple-600" />
          </div>

          {/* Content */}
          <div className="text-center mb-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-1">
              Change User Role
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              Update role for <span className="font-medium">{user.display_name}</span>
            </p>

            <div className="text-left">
              <label className="block text-xs font-medium text-gray-700 mb-1.5">
                Select Role
              </label>
              <Dropdown
                options={ROLE_OPTIONS}
                value={selectedRole}
                onChange={(value) => setSelectedRole(value as UserRole)}
                placeholder="Select a role..."
                triggerClassName="w-full"
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirm}
              isLoading={isLoading}
              disabled={!selectedRole || selectedRole === user.user_role}
              className="flex-1"
            >
              Change Role
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(dialog, document.body);
}
