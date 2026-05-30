"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { Button } from "@/shared/ui/Button";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import "swiper/css/navigation";

import type { SliderHeroBannerProps } from "@/types";
import { OptimizedImage } from "@/shared/ui/OptimizedImage/OptimizedImage";
import styles from "./SliderHeroBanner.module.css";

interface SwiperContentProps extends SliderHeroBannerProps {
  onLoaded?: () => void;
}

export default function SwiperContent({ slides, onLoaded }: SwiperContentProps) {
  const swiperRef = useRef<SwiperType>(null);



  const validSlides = slides.filter((slide) => slide?.image?.[0]?.url);

  return (
    <>
      <Swiper
        modules={[Autoplay, Navigation]}
        speed={500}
        loop={true}
        grabCursor={true}
        autoplay={{
          delay: 6000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        navigation={{
          prevEl: `.${styles.navButtonPrev}`,
          nextEl: `.${styles.navButtonNext}`,
        }}
        onAfterInit={(swiper) => {
          swiperRef.current = swiper;
          // Small timeout to ensure first frame is rendered
          setTimeout(() => {
            onLoaded?.();
          }, 50);
        }}
        onBeforeInit={(swiper) => {
          swiperRef.current = swiper;
        }}
        className={styles.swiperContainer}
      >
        {validSlides.map((slide, index) => (
          <SwiperSlide key={slide.id || index} className={styles.swiperSlide}>
            <div className={styles.slideContentWrapper}>
              <div className={styles.backgroundImageWrapper}>
                <OptimizedImage
                  src={slide.image[0].url}
                  alt={slide.title}
                  fill={true}
                  className={styles.backgroundImage}
                  priority={index === 0}
                  quality={80}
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
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Custom Navigation */}
      {validSlides.length > 1 && (
        <div className={styles.navigationWrapper}>
          <div className={styles.navigationButtons}>
            <Button.Root
              className={`${styles.navButton} ${styles.navButtonPrev}`}
              aria-label="Previous slide"
              size="none"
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
              className={`${styles.navButton} ${styles.navButtonNext}`}
              aria-label="Next slide"
              size="none"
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
      )}
    </>
  );
}
