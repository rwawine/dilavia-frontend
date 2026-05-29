"use client";

import { ReactNode, Children, cloneElement, isValidElement } from "react";
import styles from "./ButtonGroup.module.css";

interface ButtonGroupProps {
  children: ReactNode;
  orientation?: "horizontal" | "vertical";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function ButtonGroup({
  children,
  orientation = "horizontal",
  size,
  className,
}: ButtonGroupProps) {
  const childrenWithProps = Children.map(children, (child) => {
    if (isValidElement(child) && size) {
      return cloneElement(child, { size } as unknown as React.Attributes);
    }
    return child;
  });

  return (
    <div
      className={`${styles.group} ${styles[orientation]} ${className || ""}`}
      role="group"
    >
      {childrenWithProps}
    </div>
  );
}
