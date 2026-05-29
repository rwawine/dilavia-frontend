"use client";

import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Button } from "@/shared/ui/Button";
import type { SliderHeroBannerProps } from "@/types";
import { OptimizedImage } from "@/shared/ui/OptimizedImage/OptimizedImage";
import styles from "./SliderHeroBanner.module.css";

// Separate fallback component to use in loading prop
const BannerFallback = ({ slides }: SliderHeroBannerProps) => {
  if (!slides || slides.length === 0) return null;
  const slide = slides[0];
  if (!slide || !slide.image?.[0]?.url) return null;

  return (
    <div className={styles.slideContentWrapper}>
      <div className={styles.backgroundImageWrapper}>
        <OptimizedImage
          src={slide.image[0].url}
          alt={slide.title}
          fill={true}
          className={styles.backgroundImage}
          priority={true}
          quality={90}
          sizes="100vw"
        />
        <div className={styles.overlay} />
      </div>
      <div className={styles.contentContainer}>
        <div className={styles.textContent}>
          <div className={styles.textTop}>
            <h2 className={styles.title}>{slide.title}</h2>
            <p className={styles.description}>{slide.description}</p>
          </div>
          <div className={styles.buttonWrapper}>
            <Button.Root asChild variant="neutral" mode="lighter">
              <Link href={slide.buttonLink}>
                {slide.buttonText}
              </Link>
            </Button.Root>
          </div>
        </div>
      </div>
    </div>
  );
};

// Dynamically import Swiper part with SSR disabled
const SwiperContent = dynamic(() => import("./SwiperContent"), {
  ssr: false,
  loading: () => null,
});

export default function HeroBanner({ slides }: SliderHeroBannerProps) {
  const [isLoaded, setIsLoaded] = React.useState(false);

  if (!slides || slides.length === 0) return null;
  const validSlides = slides.filter((slide) => slide?.image?.[0]?.url);
  if (validSlides.length === 0) return null;

  return (
    <div
      className={styles.heroWrapper}
      role="region"
      aria-label="Главный слайдер"
      data-v3="true"
    >
      {!isLoaded && (
        <div className={styles.fallbackWrapper}>
          <BannerFallback slides={validSlides} />
        </div>
      )}
      <SwiperContent
        slides={validSlides}

        onLoaded={() => setIsLoaded(true)}
      />
    </div>
  );
}
