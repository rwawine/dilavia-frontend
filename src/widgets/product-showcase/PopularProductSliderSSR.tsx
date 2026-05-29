"use client";
import React, { useRef, useState, useEffect } from "react";
import { ProductCard } from "@/entities/product";
import { Product } from "@/entities/product";
import styles from "./PopularProduct.module.css";
import { usePopularProductStrings } from "@/app/providers/UiStringsProvider";

interface PopularProductSliderSSRProps {
  products: Product[];
  title?: string;
  description?: string;
  titleTag?: "h1" | "h2" | "h3";
  priority?: boolean;
}

// Lazy-loaded Swiper component
const LazySwiper = React.lazy(() => import("./PopularProductSwiperCore"));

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
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);
  const TitleTag = titleTag;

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
        rootMargin: "200px", // Start loading 200px before entering viewport
        threshold: 0,
      },
    );

    observer.observe(containerRef.current);

    return () => observer.disconnect();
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
          <button
            className={`${styles.arrowBtn} ${styles.arrowBtnInline} ${styles.left} popular-swiper-prev`}
            aria-label={s.prevLabel}
            disabled={isBeginning}
            aria-disabled={isBeginning}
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
          </button>
          <button
            className={`${styles.arrowBtn} ${styles.arrowBtnInline} ${styles.right} popular-swiper-next`}
            aria-label={s.nextLabel}
            disabled={isEnd}
            aria-disabled={isEnd}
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
          </button>
        </div>
      </div>

      {shouldLoadSwiper ? (
        <React.Suspense fallback={<FallbackGrid />}>
          <LazySwiper
            products={products}
            priority={priority}
            onNavigationUpdate={(beginning: boolean, end: boolean) => {
              setIsBeginning(beginning);
              setIsEnd(end);
            }}
          />
        </React.Suspense>
      ) : (
        <FallbackGrid />
      )}
    </div>
  );
}
