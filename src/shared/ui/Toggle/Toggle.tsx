"use client";

import React, { useState } from "react";
import styles from "./Toggle.module.css";

interface ToggleProps {
  pressed?: boolean;
  checked?: boolean; // Alias for pressed
  onPressedChange?: (pressed: boolean) => void;
  onChange?: (checked: boolean) => void; // Alias for onPressedChange
  disabled?: boolean;
  defaultPressed?: boolean;
  className?: string;
  "aria-label"?: string;
  label?: string; // Text label
  size?: "sm" | "md" | "lg";
}

export function Toggle({
  pressed: propPressed,
  checked: propChecked,
  onPressedChange,
  onChange,
  disabled = false,
  defaultPressed = false,
  className,
  "aria-label": ariaLabel,
  label,
  size = "md",
}: ToggleProps) {
  const [internalPressed, setInternalPressed] = useState(defaultPressed);

  // Handle aliases
  const isControlled = propPressed !== undefined || propChecked !== undefined;
  const pressed = propPressed ?? propChecked ?? internalPressed;

  const handleClick = () => {
    if (disabled) return;

    const newValue = !pressed;

    if (!isControlled) {
      setInternalPressed(newValue);
    }

    onPressedChange?.(newValue);
    onChange?.(newValue);
  };

  const sizeClass = styles[size] || styles.md;

  return (
    <label
      className={`${styles.toggleWrapper} ${disabled ? styles.disabled : ""} ${className || ""}`}
    >
      <button
        type="button"
        className={`${styles.toggle} ${sizeClass}`}
        onClick={handleClick}
        disabled={disabled}
        aria-pressed={pressed}
        aria-label={ariaLabel || label}
        data-state={pressed ? "on" : "off"}
      >
        <span className={styles.toggleThumb} />
      </button>
      {label && <span className={styles.label}>{label}</span>}
    </label>
  );
}
