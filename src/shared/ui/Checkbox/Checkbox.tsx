"use client";

import React, { forwardRef } from "react";
import { Root as CheckboxRoot } from "./CheckboxBase";

export interface CheckboxProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange"
> {
  label?: React.ReactNode;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  className?: string;
}

const CheckboxWrapper = forwardRef<HTMLButtonElement, CheckboxProps>(
  (
    { label, checked = false, onCheckedChange, disabled, className, ...props },
    ref,
  ) => {
    return (
      <label
        className={`flex items-start gap-2.5 cursor-pointer ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${
          className || ""
        }`}
      >
        <CheckboxRoot
          checked={checked}
          onCheckedChange={(c) => onCheckedChange?.(c === true)}
          disabled={disabled}
          ref={ref}
          {...props}
        />
        {label && <span className="text-paragraph-sm text-text-strong-950 mt-0.5 select-none">{label}</span>}
      </label>
    );
  },
);

CheckboxWrapper.displayName = "Checkbox";

export const Checkbox = Object.assign(CheckboxWrapper, { Root: CheckboxRoot });
