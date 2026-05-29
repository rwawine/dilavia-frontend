import React from "react";
import styles from "./Skeleton.module.css";
import clsx from "clsx";

interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  borderRadius?: string | number;
}

/**
 * Base Skeleton component
 */
export function Skeleton({
  className,
  width,
  height,
  borderRadius,
}: SkeletonProps): React.ReactElement {
  return (
    <div
      className={clsx(styles.skeleton, className)}
      style={{
        width,
        height,
        borderRadius,
      }}
    />
  );
}

/**
 * Text line skeleton
 */
export function TextSkeleton({
  width = "100%",
  size = "md",
  className,
}: {
  width?: string | number;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}): React.ReactElement {
  const sizeClass = styles[`text--${size}`];
  return (
    <div
      className={clsx(styles.text, sizeClass, className)}
      style={{ width }}
    />
  );
}

/**
 * Circle skeleton (for avatars, icons)
 */
export function CircleSkeleton({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}): React.ReactElement {
  return (
    <div
      className={clsx(styles.circle, className)}
      style={{ width: size, height: size }}
    />
  );
}

/**
 * Product Card Skeleton
 */
export function ProductCardSkeleton(): React.ReactElement {
  return (
    <div className={styles.productCard}>
      <div className={styles.productCard__image} />
      <div className={styles.productCard__content}>
        <div className={styles.productCard__title} />
        <div className={styles.productCard__price} />
        <div className={styles.productCard__button} />
      </div>
    </div>
  );
}

/**
 * Product Grid Skeleton (multiple cards)
 */
export function ProductGridSkeleton({
  count = 8,
}: {
  count?: number;
}): React.ReactElement {
  return (
    <div className={styles.productGrid}>
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

/**
 * Hero Banner Skeleton
 */
export function HeroBannerSkeleton(): React.ReactElement {
  return <div className={styles.heroBanner} />;
}

/**
 * Product Slider Skeleton
 */
export function ProductSliderSkeleton({
  count = 4,
}: {
  count?: number;
}): React.ReactElement {
  return (
    <div className={styles.productSlider}>
      <div className={styles.productSlider__header}>
        <div className={styles.productSlider__title} />
        <div className={styles.productSlider__description} />
      </div>
      <div className={styles.productSlider__cards}>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className={styles.productSlider__card} />
        ))}
      </div>
    </div>
  );
}
