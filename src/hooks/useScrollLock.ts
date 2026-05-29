"use client";

import { useEffect } from "react";

/**
 * Hook to lock body scroll when modals/drawers are open.
 * Automatically compensates for scrollbar width to prevent layout shift.
 *
 * @param isLocked - Whether scroll should be locked
 *
 * @example
 * const [isOpen, setIsOpen] = useState(false);
 * useScrollLock(isOpen);
 */
export function useScrollLock(isLocked: boolean): void {
  useEffect(() => {
    if (isLocked) {
      // Calculate scrollbar width to prevent layout shift
      const scrollbarWidth =
        window.innerWidth - document.documentElement.clientWidth;

      document.body.style.overflow = "hidden";
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    } else {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
    };
  }, [isLocked]);
}
