"use client";

import Image from "next/image";
import styles from "./OptimizedImage.module.css";

const FALLBACK_SRC = "/images/no-image.png";

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  priority?: boolean;
  className?: string;
  sizes?: string;
  quality?: number;
  placeholder?: "blur" | "empty";
  blurDataURL?: string;
  fill?: boolean;
  aspectRatio?: string;
  style?: React.CSSProperties;
  onLoad?: () => void;
  onError?: () => void;
}

export function OptimizedImage({
  src,
  alt,
  width,
  height,
  priority = false,
  className = "",
  sizes = "100vw",
  quality = 80,
  placeholder = "empty",
  blurDataURL,
  fill = false,
  aspectRatio,
  style,
  onLoad,
  onError,
}: OptimizedImageProps) {
  // Формируем className статично
  const containerClassName = className
    ? `${styles.container} ${className}`.trim()
    : styles.container;

  const imageSrc = src || FALLBACK_SRC;

  return (
    <div
      className={containerClassName}
      suppressHydrationWarning
      style={{
        aspectRatio: aspectRatio || (width && height ? `${width}/${height}` : undefined),
        ...style
      }}
    >
      <Image
        src={imageSrc}
        alt={alt}
        width={!fill ? width || 400 : undefined}
        height={!fill ? height || 300 : undefined}
        fill={fill}
        className={styles.image}
        priority={priority}
        fetchPriority={priority ? "high" : "auto"}
        placeholder={placeholder}
        blurDataURL={blurDataURL}
        sizes={sizes}
        quality={quality}
        onLoad={onLoad}
        onError={onError}
        style={{
          ...style,
          height: style?.height === "auto" ? undefined : style?.height,
          backgroundColor: "#fff",
        }}
        unoptimized={
          typeof imageSrc === "string" &&
          imageSrc.toLowerCase().endsWith(".gif")
        }
      />
    </div>
  );
}
