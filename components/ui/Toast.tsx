"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CheckCircle, XCircle, AlertCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "warning" | "info";

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastItemProps {
  readonly toast: Toast;
  readonly onClose: (id: string) => void;
}

const TOAST_DURATION = {
  success: 4000,
  error: 6000,
  warning: 5000,
  info: 4000,
} as const;

const TOAST_ICONS = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertCircle,
  info: Info,
} as const;

const TOAST_STYLES = {
  success: "bg-green-50 border-l-green-500 text-green-900",
  error: "bg-red-50 border-l-red-500 text-red-900",
  warning: "bg-yellow-50 border-l-yellow-500 text-yellow-900",
  info: "bg-blue-50 border-l-blue-500 text-blue-900",
} as const;

const ICON_STYLES = {
  success: "text-green-500",
  error: "text-red-500",
  warning: "text-yellow-500",
  info: "text-blue-500",
} as const;

const TOAST_TITLES = {
  success: "Success!",
  error: "Error!",
  warning: "Warning!",
  info: "Info",
} as const;

function ToastItem({ toast, onClose }: ToastItemProps) {
  const [isVisible, setIsVisible] = React.useState(false);
  const [isLeaving, setIsLeaving] = React.useState(false);

  const Icon = TOAST_ICONS[toast.type];

  React.useEffect(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsVisible(true);
      });
    });

    const duration = TOAST_DURATION[toast.type];
    const timer = setTimeout(() => {
      handleClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [toast.type]);

  const handleClose = () => {
    setIsLeaving(true);
    setIsVisible(false);
    setTimeout(() => {
      onClose(toast.id);
    }, 300);
  };

  return (
    <div
      className={cn(
        "relative px-4 py-3 rounded-lg border border-gray-200 border-l-4 shadow-lg min-w-[320px] max-w-[400px]",
        "transform transition-all duration-300 ease-out",
        isVisible && !isLeaving
          ? "translate-x-0 opacity-100"
          : "translate-x-full opacity-0",
        TOAST_STYLES[toast.type]
      )}
      role="alert"
    >
      <button
        type="button"
        onClick={handleClose}
        className="absolute top-2 right-2 p-0.5 rounded hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600"
        aria-label="Close"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex items-center gap-2 mb-0.5">
        <Icon className={cn("w-4 h-4 shrink-0", ICON_STYLES[toast.type])} />
        <span className="font-medium text-sm">{TOAST_TITLES[toast.type]}</span>
      </div>

      <p className="text-xs pl-6 pr-6 opacity-80">{toast.message}</p>
    </div>
  );
}

interface ToastContextType {
  showToast: (type: ToastType, message: string) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  warning: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = React.createContext<ToastContextType | null>(null);

export function useToast(): ToastContextType {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

interface ToastProviderProps {
  readonly children: React.ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const showToast = React.useCallback((type: ToastType, message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
  }, []);

  const removeToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const contextValue = React.useMemo<ToastContextType>(
    () => ({
      showToast,
      success: (message: string) => showToast("success", message),
      error: (message: string) => showToast("error", message),
      warning: (message: string) => showToast("warning", message),
      info: (message: string) => showToast("info", message),
    }),
    [showToast]
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onClose={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}