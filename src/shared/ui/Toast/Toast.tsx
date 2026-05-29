"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";
import styles from "./Toast.module.css";
import { Button } from "@/shared/ui";

type ToastType = "default" | "success" | "error" | "warning" | "info";

interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

interface ToastContextType {
  toast: (
    message: string,
    options?: { type?: ToastType; duration?: number },
  ) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  warning: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message: string, options?: { type?: ToastType; duration?: number }) => {
      const id = Math.random().toString(36).slice(2, 9);
      const duration = options?.duration ?? 3000;
      const type = options?.type ?? "default";

      setToasts((prev) => [...prev, { id, message, type, duration }]);

      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
    },
    [removeToast],
  );

  const toast = useCallback(
    (message: string, options?: { type?: ToastType; duration?: number }) => {
      addToast(message, options);
    },
    [addToast],
  );

  const success = useCallback(
    (message: string) => addToast(message, { type: "success" }),
    [addToast],
  );
  const error = useCallback(
    (message: string) => addToast(message, { type: "error" }),
    [addToast],
  );
  const warning = useCallback(
    (message: string) => addToast(message, { type: "warning" }),
    [addToast],
  );
  const info = useCallback(
    (message: string) => addToast(message, { type: "info" }),
    [addToast],
  );

  return (
    <ToastContext.Provider value={{ toast, success, error, warning, info }}>
      {children}
      <div className={styles.container}>
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`${styles.toast} ${styles[t.type]}`}
            role="alert"
          >
            <span className={styles.message}>{t.message}</span>
            <Button.Root
              type="button"
              className={styles.closeButton}
              onClick={() => removeToast(t.id)}
              aria-label="Закрыть"
              variant="neutral"
              mode="ghost"
            >
              ×
            </Button.Root>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// Standalone toast function for simpler usage
let toastFn: ToastContextType["toast"] | null = null;

export function setToastFunction(fn: ToastContextType["toast"]) {
  toastFn = fn;
}

export function toast(
  message: string,
  options?: { type?: ToastType; duration?: number },
) {
  if (toastFn) {
    toastFn(message, options);
  } else {
    console.warn(
      "Toast function not initialized. Wrap your app with ToastProvider.",
    );
  }
}
