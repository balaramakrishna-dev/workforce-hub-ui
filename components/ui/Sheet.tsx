"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SheetProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly children: React.ReactNode;
  readonly width?: number;
  readonly className?: string;
}

export function Sheet({
  isOpen,
  onClose,
  children,
  width = 400,
  className,
}: SheetProps) {
  const [mounted, setMounted] = React.useState(false);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    let animationFrameId: number;
    let timeoutId: NodeJS.Timeout;

    if (isOpen) {
      setMounted(true);
      // Calculate scrollbar width to prevent layout shift
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      document.body.style.paddingRight = `${scrollbarWidth}px`;
      // Use double requestAnimationFrame for reliable animation
      // First rAF: browser schedules paint of initial state
      // Second rAF: browser has painted, safe to trigger transition
      animationFrameId = requestAnimationFrame(() => {
        animationFrameId = requestAnimationFrame(() => {
          setVisible(true);
        });
      });
    } else {
      setVisible(false);
      timeoutId = setTimeout(() => {
        setMounted(false);
        document.body.style.overflow = "";
        document.body.style.paddingRight = "";
      }, 300);
    }

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [isOpen]);

  // Handle escape key
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      globalThis.addEventListener("keydown", handleKeyDown);
    }
    return () => globalThis.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 bg-black/50 transition-opacity duration-300",
          visible ? "opacity-100" : "opacity-0"
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet Panel */}
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "fixed inset-y-0 right-0 flex flex-col bg-white border-l border-gray-200 overflow-hidden",
          "transform transition-transform duration-300 ease-out",
          visible ? "translate-x-0" : "translate-x-full",
          className
        )}
        style={{ width }}
      >
        {children}
      </div>
    </div>
  );
}

interface SheetHeaderProps {
  readonly title: string;
  readonly description?: string;
  readonly onClose: () => void;
}

export function SheetHeader({ title, description, onClose }: SheetHeaderProps) {
  return (
    <div className="flex items-start justify-between px-4 py-3 border-b border-gray-200">
      <div>
        <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
        {description && (
          <p className="mt-0.5 text-xs text-gray-500">{description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={onClose}
        className="p-0.5 rounded text-gray-400 hover:text-gray-500 hover:bg-gray-100 transition-colors"
        aria-label="Close"
      >
        <svg
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="2"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>
    </div>
  );
}

interface SheetContentProps {
  readonly children: React.ReactNode;
  readonly className?: string;
}

export function SheetContent({ children, className }: SheetContentProps) {
  return (
    <div className={cn("flex-1 overflow-y-auto px-4 py-3 scrollbar-hide", className)}>
      {children}
    </div>
  );
}

interface SheetFooterProps {
  readonly children: React.ReactNode;
  readonly className?: string;
}

export function SheetFooter({ children, className }: SheetFooterProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-end gap-2 px-4 py-3",
        className
      )}
    >
      {children}
    </div>
  );
}