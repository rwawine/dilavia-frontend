"use client";

import React from "react";
import {
  Root as InputRoot,
  Wrapper as InputWrapperPart,
  Input as InputEl,
} from "./Input";
import { cn } from "@/utils/cn";

// Omit HTML-атрибута `size` (number): стилизованный InputEl использует
// вариант size ("lg") из tailwind-variants — иначе конфликт типов при {...props}.
export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  id?: string;
  label?: string;
  error?: string;
  required?: boolean;
}

export function InputWrapper({
  id,
  label,
  error,
  required,
  className,
  ...props
}: InputProps) {
  const hasError = !!error;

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

      <InputRoot hasError={hasError}>
        <InputWrapperPart>
          <InputEl
            id={id}
            required={required}
            aria-invalid={hasError}
            aria-describedby={error && id ? `${id}-error` : undefined}
            {...props}
          />
        </InputWrapperPart>
      </InputRoot>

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
