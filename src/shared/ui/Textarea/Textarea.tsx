"use client";

import { useState, forwardRef } from "react";
import styles from "./Textarea.module.css";

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  label: string;
  error?: string;
  className?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      id,
      label,
      value,
      onChange,
      required = false,
      error,
      disabled = false,
      placeholder = "",
      className,
      ...props
    },
    ref,
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const hasError = !!error;
    const hasValue =
      value !== undefined && value !== null && String(value).length > 0;
    const showFloatingLabel = isFocused || hasValue;

    return (
      <div className={`${styles.textareaGroup} ${className || ""}`}>
        <label
          htmlFor={id}
          className={`${styles.label} ${
            showFloatingLabel ? styles.labelFocused : ""
          } ${hasError ? styles.labelError : ""} ${
            disabled ? styles.labelDisabled : ""
          }`}
        >
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </label>
        <textarea
          id={id}
          ref={ref}
          className={`${styles.textarea} ${hasError ? styles.textareaError : ""}`}
          placeholder={isFocused ? placeholder : ""}
          value={value}
          onChange={onChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          required={required}
          disabled={disabled}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${id}-error` : undefined}
          {...props}
        />
        {hasError && (
          <span id={`${id}-error`} className={styles.errorMessage} role="alert">
            {error}
          </span>
        )}
      </div>
    );
  },
);

Textarea.displayName = "Textarea";
