"use client";
import React, { useRef, useState, useEffect, useCallback } from "react";
import { ProductCard } from "@/entities/product";
import { Product } from "@/entities/product";
import styles from "./PopularProduct.module.css";
import { usePopularProductStrings } from "@/app/providers/UiStringsProvider";
import { Button } from "@/shared/ui";
import dynamic from "next/dynamic";

interface PopularProductSliderSSRProps {
  products: Product[];
  title?: string;
  description?: string;
  titleTag?: "h1" | "h2" | "h3";
  priority?: boolean;
}

// Lazy-loaded Swiper component (disabling SSR to prevent hydration issues)
const LazySwiper = dynamic(() => import("./PopularProductSwiperCore"), { ssr: false });

export default function PopularProductSliderSSR({
  products,
  title,
  description,
  titleTag = "h1",
  priority,
}: PopularProductSliderSSRProps) {
  const s = usePopularProductStrings();
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldLoadSwiper, setShouldLoadSwiper] = useState(false);
  const prevBtnRef = useRef<HTMLButtonElement>(null);
  const nextBtnRef = useRef<HTMLButtonElement>(null);
  const TitleTag = titleTag;

  // Store a reference to Swiper's slideNext/slidePrev via a mutable ref
  // that gets set by the child SwiperCore component on mount.
  const swiperRef = useRef<{ slideNext(): void; slidePrev(): void } | null>(null);

  // Use Intersection Observer to lazy load Swiper when component is near viewport
  useEffect(() => {
    if (typeof window === "undefined" || !containerRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setShouldLoadSwiper(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: "200px",
        threshold: 0,
      },
    );

    observer.observe(containerRef.current);

    return () => observer.disconnect();
  }, []);

  const handleSwiperReady = useCallback((api: { slideNext(): void; slidePrev(): void }) => {
    swiperRef.current = api;
  }, []);

  useEffect(() => {
    const prevBtn = prevBtnRef.current;
    const nextBtn = nextBtnRef.current;

    const handlePrev = () => {
      swiperRef.current?.slidePrev();
    };
    const handleNext = () => {
      swiperRef.current?.slideNext();
    };

    if (prevBtn) prevBtn.addEventListener('click', handlePrev);
    if (nextBtn) nextBtn.addEventListener('click', handleNext);

    return () => {
      if (prevBtn) prevBtn.removeEventListener('click', handlePrev);
      if (nextBtn) nextBtn.removeEventListener('click', handleNext);
    };
  }, []);

  const handleNavigationUpdate = useCallback((beginning: boolean, end: boolean) => {
    if (prevBtnRef.current) {
      prevBtnRef.current.disabled = beginning;
      prevBtnRef.current.setAttribute("aria-disabled", String(beginning));
    }
    if (nextBtnRef.current) {
      nextBtnRef.current.disabled = end;
      nextBtnRef.current.setAttribute("aria-disabled", String(end));
    }
  }, []);

  // Fallback grid for SSR and before Swiper loads
  const FallbackGrid = () => (
    <div className={styles.gridSliderFallback}>
      {products.slice(0, 4).map((product, idx) => (
        <div key={product.id} className={styles.gridItem}>
          <ProductCard product={product} priority={priority && idx < 4}>
            <ProductCard.Image />
            <ProductCard.Info>
              <ProductCard.Price />
              <ProductCard.Actions />
            </ProductCard.Info>
          </ProductCard>
        </div>
      ))}
    </div>
  );

  return (
    <div ref={containerRef} suppressHydrationWarning>
      <div className={styles.titleRow}>
        <div>
          <TitleTag className={styles.title}>
            {title || s.defaultTitle}
          </TitleTag>
          <div className={styles.description}>
            {description || s.defaultDescription}
          </div>
        </div>
        <div className={styles.arrowGroup}>
          <Button.Root
            ref={prevBtnRef}
            className={`${styles.arrowBtn} ${styles.arrowBtnInline} ${styles.left}`}
            aria-label={s.prevLabel}
            disabled={true}
            aria-disabled={true}
            size="none"
            suppressHydrationWarning
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </Button.Root>
          <Button.Root
            ref={nextBtnRef}
            className={`${styles.arrowBtn} ${styles.arrowBtnInline} ${styles.right}`}
            aria-label={s.nextLabel}
            disabled={false}
            aria-disabled={false}
            size="none"
            suppressHydrationWarning
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </Button.Root>
        </div>
      </div>

      {shouldLoadSwiper ? (
        <LazySwiper
          products={products}
          priority={priority}
          onSwiperReady={handleSwiperReady}
          onNavigationUpdate={handleNavigationUpdate}
        />
      ) : (
        <FallbackGrid />
      )}
    </div>
  );
}
