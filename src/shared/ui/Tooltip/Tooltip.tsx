"use client";

import React, {
  ReactNode,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";
import styles from "./Tooltip.module.css";

type TooltipPosition = "top" | "bottom" | "left" | "right";

interface TooltipProps {
  content: string | ReactNode;
  children: ReactNode;
  position?: TooltipPosition;
  className?: string;
  delay?: number;
}

export function Tooltip({
  content,
  children,
  position = "top",
  className,
  delay = 0,
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const positionClass = styles[position] || styles.top;

  // Handle touch events for mobile
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    e.stopPropagation();
    setIsVisible((prev) => !prev);
  }, []);

  // Close tooltip when clicking outside
  useEffect(() => {
    if (!isVisible) return;

    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setIsVisible(false);
      }
    };

    // Auto-hide after 3 seconds on mobile
    const timer = setTimeout(() => setIsVisible(false), 3000);

    document.addEventListener("touchstart", handleClickOutside);
    document.addEventListener("click", handleClickOutside);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("click", handleClickOutside);
    };
  }, [isVisible]);

  return (
    <div
      ref={wrapperRef}
      className={`${styles.tooltipWrapper} ${className || ""}`}
      tabIndex={0}
      role="tooltip"
      onTouchStart={handleTouchStart}
    >
      {children}
      <div
        className={`${styles.tooltipContent} ${positionClass} ${isVisible ? styles.visible : ""}`}
        style={{ transitionDelay: `${delay}ms` }}
      >
        {content}
      </div>
    </div>
  );
}
