import { useState, useRef, useEffect } from 'react';

export function useTabObserver({
  onActiveTabChange,
}: {
  onActiveTabChange: (list: HTMLElement, activeTab: HTMLElement) => void;
}) {
  const [mounted, setMounted] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const callbackRef = useRef(onActiveTabChange);

  // Keep callback ref updated
  useEffect(() => {
    callbackRef.current = onActiveTabChange;
  }, [onActiveTabChange]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || !listRef.current) return;

    const list = listRef.current;
    
    const updatePosition = () => {
      const activeTab = list.querySelector('[data-state="active"]') as HTMLElement;
      if (activeTab && callbackRef.current) {
        callbackRef.current(list, activeTab);
      }
    };

    // Initial call
    updatePosition();

    // Observe changes to the 'data-state' attribute on children
    const observer = new MutationObserver((mutations) => {
      let shouldUpdate = false;
      for (const mutation of mutations) {
        if (
          mutation.type === 'attributes' &&
          mutation.attributeName === 'data-state'
        ) {
          shouldUpdate = true;
        }
      }
      if (shouldUpdate) {
        updatePosition();
      }
    });

    observer.observe(list, {
      attributes: true,
      attributeFilter: ['data-state'],
      subtree: true,
    });

    // Handle resize
    const resizeObserver = new ResizeObserver(() => {
      updatePosition();
    });
    
    resizeObserver.observe(list);

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
    };
  }, [mounted]); // Remove onActiveTabChange from dependencies

  return { mounted, listRef };
}
