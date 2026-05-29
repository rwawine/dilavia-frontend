"use client";

import { ReactNode, useEffect, useCallback } from "react";
import { Button } from "@/shared/ui/Button";
import styles from "./AlertDialog.module.css";

interface AlertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children?: ReactNode;
  cancelLabel?: string;
  confirmLabel?: string;
  onCancel?: () => void;
  onConfirm?: () => void;
  variant?: "default" | "destructive";
}

export function AlertDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  cancelLabel = "Отмена",
  confirmLabel = "Подтвердить",
  onCancel,
  onConfirm,
  variant = "default",
}: AlertDialogProps) {
  const handleEscape = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onOpenChange(false);
        onCancel?.();
      }
    },
    [onOpenChange, onCancel],
  );

  useEffect(() => {
    if (open) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [open, handleEscape]);

  if (!open) return null;

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onOpenChange(false);
      onCancel?.();
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
    onCancel?.();
  };

  const handleConfirm = () => {
    onConfirm?.();
    onOpenChange(false);
  };

  return (
    <div className={styles.overlay} onClick={handleOverlayClick}>
      <div
        className={styles.dialog}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="alert-dialog-title"
        aria-describedby={description ? "alert-dialog-description" : undefined}
      >
        <h2 id="alert-dialog-title" className={styles.title}>
          {title}
        </h2>
        {description && (
          <p id="alert-dialog-description" className={styles.description}>
            {description}
          </p>
        )}
        {children && <div className={styles.content}>{children}</div>}
        <div className={styles.actions}>
          <div className={styles.actions}>
            <Button.Root
              variant="neutral"
              mode="stroke"
              className={styles.cancelButton}
              onClick={handleCancel}
            >
              {cancelLabel}
            </Button.Root>
            <Button.Root
              variant={variant === "destructive" ? "error" : "primary"}
              mode="filled"
              className={styles.confirmButton}
              onClick={handleConfirm}
            >
              {confirmLabel}
            </Button.Root>
          </div>
        </div>
      </div>
    </div>
  );
}
