"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/shared/ui/Button";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay, Pagination } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import type { SliderHeroBannerProps } from "@/types";
import { OptimizedImage } from "@/shared/ui/OptimizedImage/OptimizedImage";
import styles from "./SliderHeroBanner.module.css";

interface SwiperContentProps extends SliderHeroBannerProps {
  onLoaded?: () => void;
}

/** Кадр 4:3 для телефона из Cloudinary-картинки; null, если URL не Cloudinary. */
function cloudinaryMobileCrop(url: string): string | null {
  if (!/^https:\/\/res\.cloudinary\.com\/.+\/image\/upload\//.test(url)) return null;
  return url.replace("/image/upload/", "/image/upload/c_fill,ar_4:3,g_auto,w_1080/");
}

export default function SwiperContent({ slides, onLoaded }: SwiperContentProps) {
  const swiperRef = useRef<SwiperType>(null);

  // Компонент грузится только на клиенте (ssr:false), поэтому window доступен сразу.
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);



  const validSlides = slides.filter((slide) => slide?.image?.[0]?.url);

  return (
    <>
      <Swiper
        modules={[Autoplay, Navigation, Pagination]}
        speed={500}
        loop={true}
        grabCursor={true}
        // На телефоне высота слайдера подстраивается под текущий слайд (без пустого
        // места под коротким текстом); на десктопе блок фиксированной высоты.
        // key перемонтирует Swiper при переходе между мобильным и десктопным режимом.
        key={isMobile ? "mobile" : "desktop"}
        autoHeight={isMobile}
        autoplay={{
          delay: 6000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        navigation={{
          prevEl: `.${styles.navButtonPrev}`,
          nextEl: `.${styles.navButtonNext}`,
        }}
        pagination={
          isMobile && validSlides.length > 1
            ? { el: `.${styles.mobileDots}`, clickable: true }
            : false
        }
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
        {validSlides.map((slide, index) => {
          // На телефоне: mobileImage из CMS, а если её нет — кадр 4:3, который
          // Cloudinary сам вырезает вокруг главного объекта (g_auto). Для картинок
          // не из Cloudinary остаётся широкая картинка целиком.
          const mobileSrc = slide.mobileImageUrl ?? cloudinaryMobileCrop(slide.image[0].url);
          const useMobileImage = isMobile && !!mobileSrc;
          return (
          <SwiperSlide key={slide.id || index} className={styles.swiperSlide}>
            <div className={styles.slideContentWrapper}>
              <div
                className={`${styles.backgroundImageWrapper} ${
                  useMobileImage ? styles.mobilePhoto : ""
                }`}
              >
                <OptimizedImage
                  src={useMobileImage ? (mobileSrc as string) : slide.image[0].url}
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
          );
        })}
      </Swiper>

      {/* Точки слайдов — только на телефоне (там стрелки скрыты) */}
      <div className={styles.mobileDots} />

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
