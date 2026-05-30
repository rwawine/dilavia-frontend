"use client";

import { useState, useRef, useEffect } from "react";
import styles from "./MultiSelect.module.css";
import { Checkbox } from "../Checkbox/Checkbox";

export interface MultiSelectOption {
  value: string;
  label: string;
}

interface MultiSelectProps {
  id: string;
  label?: string;
  options: MultiSelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

export function MultiSelect({
  id,
  label,
  options,
  value,
  onChange,
  placeholder = "Выберите...",
  error,
  disabled = false,
  required = false,
  className,
}: MultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const hasError = !!error;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsOpen(false);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!disabled) setIsOpen(!isOpen);
    }
  };

  const handleOptionClick = (optionValue: string) => {
    const isSelected = value.includes(optionValue);
    let newValue: string[];
    if (isSelected) {
      newValue = value.filter((v) => v !== optionValue);
    } else {
      newValue = [...value, optionValue];
    }
    onChange(newValue);
  };

  const handleOptionKeyDown = (e: React.KeyboardEvent, optionValue: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleOptionClick(optionValue);
    }
  };

  const getDisplayValue = () => {
    if (value.length === 0) return null;
    if (value.length === 1) {
      return options.find((opt) => opt.value === value[0])?.label;
    }
    return `Выбрано: ${value.length}`;
  };

  return (
    <div
      ref={wrapperRef}
      className={`${styles.dropdownWrapper} ${className || ""}`}
    >
      {label && (
        <label
          htmlFor={id}
          className={`${styles.label} ${hasError ? styles.labelError : ""}`}
        >
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </label>
      )}
      <button
        id={id}
        type="button"
        className={`${styles.dropdownButton} ${isOpen ? styles.dropdownButtonOpen : ""} ${hasError ? styles.dropdownButtonError : ""}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-describedby={hasError ? `${id}-error` : undefined}
      >
        {getDisplayValue() ? (
          <span>{getDisplayValue()}</span>
        ) : (
          <span className={styles.placeholder}>{placeholder}</span>
        )}
        <span className={`${styles.arrow} ${isOpen ? styles.arrowOpen : ""}`}>
          <svg
            width="12"
            height="8"
            viewBox="0 0 12 8"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M1 1.5L6 6.5L11 1.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>

      {isOpen && (
        <div
          className={styles.dropdownMenu}
          role="listbox"
          aria-multiselectable="true"
        >
          {options.map((option) => {
            const isSelected = value.includes(option.value);
            return (
              <div
                key={option.value}
                role="option"
                aria-selected={isSelected}
                className={styles.dropdownItem}
                onClick={() => handleOptionClick(option.value)}
                onKeyDown={(e) => handleOptionKeyDown(e, option.value)}
                tabIndex={0}
              >
                <Checkbox.Root
                  checked={isSelected}
                  className="pointer-events-none"
                  tabIndex={-1}
                />
                <span>{option.label}</span>
              </div>
            );
          })}
        </div>
      )}
      {hasError && (
        <span id={`${id}-error`} className={styles.errorMessage} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
