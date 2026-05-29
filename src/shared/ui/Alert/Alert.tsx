"use client";

import { ReactNode } from "react";
import { Button } from "@/shared/ui/Button";
import styles from "./Alert.module.css";

type AlertVariant = "default" | "success" | "warning" | "error" | "info";

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  icon?: ReactNode;
  onClose?: () => void;
  className?: string;
}

const defaultIcons: Record<AlertVariant, ReactNode> = {
  default: null,
  success: (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  warning: (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        d="M12 9v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  error: (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M15 9l-6 6m0-6l6 6" strokeLinecap="round" />
    </svg>
  ),
  info: (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4m0-4h.01" strokeLinecap="round" />
    </svg>
  ),
};

export function Alert({
  variant = "default",
  title,
  children,
  icon,
  onClose,
  className,
}: AlertProps) {
  const displayIcon = icon !== undefined ? icon : defaultIcons[variant];

  return (
    <div
      className={`${styles.alert} ${styles[variant]} ${className || ""}`}
      role="alert"
    >
      {displayIcon && <span className={styles.icon}>{displayIcon}</span>}
      <div className={styles.content}>
        {title && <div className={styles.title}>{title}</div>}
        <div className={styles.message}>{children}</div>
      </div>
      {onClose && (
        <Button
          variant="ghost"
          size="sm"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Закрыть"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
          </svg>
        </Button>
      )}
    </div>
  );
}
