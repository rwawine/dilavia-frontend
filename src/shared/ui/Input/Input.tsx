"use client";

import { useState } from "react";
import styles from "./Input.module.css";

interface InputProps {
  id: string;
  label: string;
  placeholder?: string;
  type?: "text" | "tel" | "email" | "password" | "number";
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  name?: string;
  autoComplete?: string;
  maxLength?: number;
  minLength?: number;
  pattern?: string;
  className?: string;
}

export function Input({
  id,
  label,
  placeholder = "",
  type = "text",
  value,
  onChange,
  onBlur,
  required = false,
  error,
  disabled = false,
  name,
  autoComplete,
  maxLength,
  minLength,
  pattern,
  className,
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const hasError = !!error;
  const showFloatingLabel = isFocused || value.length > 0;

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  return (
    <div className={`${styles.inputGroup} ${className || ""}`}>
      <label
        htmlFor={id}
        className={`${styles.label} ${showFloatingLabel ? styles.labelFocused : ""} ${hasError ? styles.labelError : ""} ${disabled ? styles.labelDisabled : ""}`}
      >
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      <input
        id={id}
        name={name || id}
        type={type}
        className={`${styles.input} ${hasError ? styles.inputError : ""} ${disabled ? styles.inputDisabled : ""}`}
        placeholder={isFocused ? placeholder : ""}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={handleBlur}
        required={required}
        disabled={disabled}
        autoComplete={autoComplete}
        maxLength={maxLength}
        minLength={minLength}
        pattern={pattern}
        aria-invalid={hasError}
        aria-describedby={hasError ? `${id}-error` : undefined}
      />
      {hasError && (
        <span id={`${id}-error`} className={styles.errorMessage} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
