"use client";

import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { getImageProps } from "next/image";
import { Button } from "@/shared/ui/Button";
import type { SliderHeroBannerProps } from "@/types";
import styles from "./SliderHeroBanner.module.css";
import { cloudinaryMobileCrop } from "./mobileCrop";

// Separate fallback component to use in loading prop
const BannerFallback = ({ slides }: SliderHeroBannerProps) => {
  if (!slides || slides.length === 0) return null;
  const slide = slides[0];
  if (!slide || !slide.image?.[0]?.url) return null;

  // Заготовка должна быть копией мобильного слайдера (рамка 4:3 и та же картинка),
  // иначе при подмене на настоящий Swiper высота баннера скачет (CLS). Картинку для
  // телефона берём через <picture>: тот же URL, что у слайдера, поэтому второй раз
  // она не скачивается.
  const wide = slide.image[0].url;
  const mobileSrc = slide.mobileImageUrl ?? cloudinaryMobileCrop(wide);
  const common = { alt: slide.title, sizes: "100vw", fill: true } as const;
  const desktop = getImageProps({ ...common, src: wide, priority: true, quality: 90 });
  const mobile = mobileSrc ? getImageProps({ ...common, src: mobileSrc, quality: 80 }) : null;

  return (
    <div className={styles.slideContentWrapper}>
      <div
        className={`${styles.backgroundImageWrapper} ${mobile ? styles.mobilePhoto : ""}`}
      >
        <div
          className={styles.backgroundImage}
          style={{ position: "relative", display: "inline-block", overflow: "hidden", borderRadius: "0.375rem" }}
        >
          <picture>
            {mobile && (
              <source media="(max-width: 768px)" srcSet={mobile.props.srcSet} sizes="100vw" />
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              {...desktop.props}
              alt={slide.title}
              style={{
                ...desktop.props.style,
                objectFit: "cover",
                objectPosition: "center",
                backgroundColor: "#fff",
              }}
            />
          </picture>
        </div>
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
