"use client";

import React from "react";
import {
  Root as SelectRoot,
  Trigger as SelectTrigger,
  Value as SelectValue,
  Content as SelectContent,
  Item as SelectItem,
  selectVariants,
} from "./Select";
import { cn } from "@/utils/cn";
import { Dropdown } from "../Dropdown";
import { Checkbox } from "../Checkbox/Checkbox";
import { RiArrowDownSLine } from "@remixicon/react";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps<M extends boolean = boolean> {
  id?: string;
  label?: string;
  options: SelectOption[];
  value: M extends true ? string[] : string;
  onChange: M extends true ? (value: string[]) => void : (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  name?: string;
  multiple?: M;
}

export function SelectWrapper<M extends boolean = false>({
  id,
  label,
  value,
  onChange,
  options,
  error,
  disabled = false,
  required = false,
  placeholder = "Выберите...",
  className,
  multiple = false as M,
}: SelectProps<M>) {
  const hasError = !!error;
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const [triggerWidth, setTriggerWidth] = React.useState<number | undefined>(undefined);

  React.useEffect(() => {
    if (!triggerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setTriggerWidth(entry.target.getBoundingClientRect().width);
      }
    });
    observer.observe(triggerRef.current);
    return () => observer.disconnect();
  }, []);

  // Render multiple selection dropdown using our Dropdown component
  if (multiple) {
    const selectedValues: string[] = Array.isArray(value) ? value : [];
    const hasSelected = selectedValues.length > 0;

    const displayValue = hasSelected
      ? options
        .filter((opt) => selectedValues.includes(opt.value))
        .map((opt) => opt.label)
        .join(", ")
      : placeholder;

    return (
      <div className={cn("flex flex-col gap-1.5 w-full", className)}>
        {label && (
          <label
            htmlFor={id}
            className="text-label-sm text-text-strong-950 font-medium"
          >
            {label}
            {required && (
              <span aria-hidden="true" className="text-error-base ml-0.5">
                *
              </span>
            )}
          </label>
        )}

        <Dropdown.Root>
          <Dropdown.Trigger asChild>
            <button
              ref={triggerRef}
              id={id}
              type="button"
              disabled={disabled}
              className={cn(
                selectVariants({ hasError }).triggerRoot(),
                "flex h-12 min-h-12 w-full items-center gap-2 rounded-10 pl-3 pr-2.5",
                "transition duration-200 ease-out text-left",
                hasError
                  ? "ring-error-base focus:shadow-button-error-focus focus:ring-error-base"
                  : "hover:bg-bg-weak-50 hover:ring-transparent focus:shadow-button-important-focus focus:outline-none focus:ring-stroke-strong-950",
                disabled &&
                  "pointer-events-none bg-bg-weak-50 text-text-disabled-300 shadow-none ring-transparent",
                !hasSelected ? "text-text-sub-600" : "text-text-strong-950",
                className
              )}
            >
              <span className="line-clamp-1 flex-1">{displayValue}</span>
              <RiArrowDownSLine 
                className={cn(
                  selectVariants({ hasError }).triggerArrow(),
                  !hasSelected ? "text-text-soft-400 group-hover/trigger:text-text-sub-600" : "text-text-sub-600"
                )} 
              />
            </button>
          </Dropdown.Trigger>
          <Dropdown.Content
            align="start"
            style={{ width: triggerWidth ? `${triggerWidth}px` : undefined }}
            className="max-h-[240px] overflow-y-auto"
          >
            {options.map((option) => {
              const isSelected = selectedValues.includes(option.value);
              return (
                <Dropdown.Item
                  key={option.value}
                  onClick={(e) => {
                    e.preventDefault();
                    const nextValues = isSelected
                      ? selectedValues.filter((v) => v !== option.value)
                      : [...selectedValues, option.value];
                    (onChange as (val: string[]) => void)(nextValues);
                  }}
                  className="flex items-center gap-2.5 cursor-pointer min-h-12"
                >
                  <Checkbox.Root
                    checked={isSelected}
                    className="pointer-events-none shrink-0"
                  />
                  <span>{option.label}</span>
                </Dropdown.Item>
              );
            })}
          </Dropdown.Content>
        </Dropdown.Root>

        {hasError && (
          <span
            id={id ? `${id}-error` : undefined}
            role="alert"
            className="text-label-sm text-error-base mt-1"
          >
            {error}
          </span>
        )}
      </div>
    );
  }

  // Fallback to standard single selection Radix select
  const singleValue = typeof value === "string" ? value : "";

  return (
    <div className={cn("flex flex-col gap-1.5 w-full", className)}>
      {label && (
        <label
          htmlFor={id}
          className="text-label-sm text-text-strong-950 font-medium"
        >
          {label}
          {required && (
            <span aria-hidden="true" className="text-error-base ml-0.5">
              *
            </span>
          )}
        </label>
      )}

      <SelectRoot
        value={singleValue}
        onValueChange={onChange as (val: string) => void}
        disabled={disabled}
        hasError={hasError}
      >
        <SelectTrigger id={id}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </SelectRoot>

      {hasError && (
        <span
          id={id ? `${id}-error` : undefined}
          role="alert"
          className="text-label-sm text-error-base mt-1"
        >
          {error}
        </span>
      )}
    </div>
  );
}
