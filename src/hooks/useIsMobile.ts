"use client";

import { useState, useEffect } from "react";

/**
 * Hook to detect if the current viewport is mobile.
 * Uses resize event listener for responsive updates.
 *
 * @param breakpoint - Max width in pixels to consider as mobile (default: 767)
 * @returns boolean indicating if viewport is mobile
 *
 * @example
 * const isMobile = useIsMobile();
 * const isTablet = useIsMobile(1023);
 */
export function useIsMobile(breakpoint = 767): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= breakpoint);
    };

    // Check immediately
    checkMobile();

    // Listen for resize events
    window.addEventListener("resize", checkMobile);

    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, [breakpoint]);

  return isMobile;
}
