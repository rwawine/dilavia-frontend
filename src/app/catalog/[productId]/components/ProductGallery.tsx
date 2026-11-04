"use client";

import React, { useState, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Thumbs, Pagination } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import "swiper/css/pagination";
import "@fancyapps/ui/dist/fancybox/fancybox.css";

import { OptimizedImage } from "@/shared/ui";
import { buildProductImageAlt } from "@/lib/product-seo";
import styles from "../ProductDetail.module.css";

interface ProductGalleryProps {
  images: string[];
  productName: string;
  color?: string | null;
  isMobile: boolean;
}

/**
 * Product gallery component with main image swiper and thumbnails.
 * Loaded dynamically to improve initial page load performance.
 */
export function ProductGallery({
  images,
  productName,
  color,
  isMobile,
}: ProductGalleryProps) {
  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperType | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const mainSwiperRef = useRef<SwiperType | null>(null);

  const handleThumbClick = (index: number) => {
    if (mainSwiperRef.current) {
      mainSwiperRef.current.slideToLoop(index);
    }
  };

  const openFancybox = async (startIndex: number) => {
    const { Fancybox } = await import("@fancyapps/ui");
    Fancybox.show(
      images.map((img) => ({
        src: img,
        type: "image",
        caption: productName,
      })),
      { startIndex },
    );
  };

  return (
    <div className={styles.gallery}>
      <div className={styles.customSwiperWrapper}>
        <Swiper
          modules={[Navigation, Thumbs, Pagination]}
          spaceBetween={10}
          speed={600}
          navigation={{
            prevEl: prevRef.current,
            nextEl: nextRef.current,
          }}
          onBeforeInit={(swiper) => {
            mainSwiperRef.current = swiper;
            // Need to update navigation after init because refs are not null anymore
            if (typeof swiper.params.navigation !== 'boolean') {
              const navigation = swiper.params.navigation;
              if (navigation) {
                navigation.prevEl = prevRef.current;
                navigation.nextEl = nextRef.current;
              }
            }
            swiper.navigation.init();
            swiper.navigation.update();
          }}
          pagination={
            isMobile && images.length > 1 ? { clickable: true } : false
          }
          thumbs={{
            swiper:
              thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null,
          }}
          className={styles.mainSwiper}
          loop={images.length > 1}
          grabCursor={images.length > 1}
          onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
        >
          {images.map((image, index) => (
            <SwiperSlide key={index}>
              <div
                className={`${styles.slideWrapper} cursor-pointer`}
                onClick={() => openFancybox(index)}
              >
                <OptimizedImage
                  src={image}
                  className={styles.mainSwiperSlide}
                  alt={buildProductImageAlt(productName, color, index, images.length)}
                  priority={index === 0}
                  aspectRatio="4/3"
                  width={800}
                  height={600}
                  quality={90}
                  sizes="(max-width: 768px) 100vw, 800px"
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Custom bullets */}
        {images.length > 1 && (
          <div className={styles.bullets}>
            {images.map((_, idx) => (
              <button
                key={idx}
                className={styles.bullet}
                onClick={() => {
                  if (mainSwiperRef.current) {
                    mainSwiperRef.current.slideToLoop(idx);
                  }
                }}
                aria-label={`Перейти к слайду ${idx + 1}`}
                type="button"
              >
                <div
                  className={[
                    styles.bulletBar,
                    idx === activeIndex ? styles.bulletBarActive : "",
                  ].join(" ")}
                />
              </button>
            ))}
          </div>
        )}

        {/* Navigation arrows */}
        {images.length > 1 && (
          <div className={styles.swiperNavigation}>
            <button
              ref={prevRef}
              aria-label="Предыдущее изображение"
              className={styles.prevBtn}
              type="button"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M15.4637 5.4593L8.923 12L15.4637 18.5408C15.5126 18.5896 15.5553 18.6422 15.5919 18.6976C15.8482 19.0858 15.8054 19.6133 15.4637 19.955C15.0732 20.3455 14.4401 20.3455 14.0495 19.955L6.80168 12.7071C6.61415 12.5196 6.50879 12.2653 6.50879 12C6.50879 11.7348 6.61415 11.4805 6.80168 11.2929L14.0495 4.04509C14.4401 3.65457 15.0732 3.65457 15.4637 4.04509C15.8543 4.43561 15.8543 5.06878 15.4637 5.4593Z"
                  fill="white"
                />
              </svg>
            </button>
            <button
              ref={nextRef}
              aria-label="Следующее изображение"
              className={styles.nextBtn}
              type="button"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M8.54778 18.5408L15.0885 12L8.54778 5.4593C8.49896 5.41049 8.45625 5.35788 8.41964 5.30243C8.18883 4.95287 8.20053 4.49031 8.45472 4.1522C8.48279 4.11487 8.5138 4.07906 8.54778 4.04509C8.65218 3.94069 8.77392 3.8642 8.90373 3.81562C9.0774 3.75062 9.26552 3.73558 9.44588 3.7705C9.63497 3.80711 9.81554 3.89864 9.96199 4.04509L17.2098 11.2929C17.3974 11.4805 17.5027 11.7348 17.5027 12C17.5027 12.2653 17.3974 12.5196 17.2098 12.7072L9.96199 19.955C9.57146 20.3455 8.9383 20.3455 8.54778 19.955C8.49896 19.9062 8.45625 19.8536 8.41964 19.7981C8.16335 19.41 8.20607 18.8825 8.54778 18.5408Z"
                  fill="white"
                />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Thumbnails Swiper */}
      <Swiper
        onSwiper={setThumbsSwiper}
        modules={[Thumbs]}
        spaceBetween={10}
        slidesPerView={4}
        watchSlidesProgress={true}
        className={styles.thumbsSwiper}
        breakpoints={{
          480: { slidesPerView: 4 },
          768: { slidesPerView: 5 },
          1024: { slidesPerView: 6 },
        }}
      >
        {images.map((image, index) => (
          <SwiperSlide
            key={index}
            className={[
              styles.thumbSlide,
              activeIndex === index ? styles.thumbSlideActive : "",
            ].join(" ")}
            onClick={() => handleThumbClick(index)}
          >
            <OptimizedImage
              src={image}
              className="object-cover w-full h-full rounded-md"
              alt={`${buildProductImageAlt(productName, color, index, images.length)} (миниатюра)`}
              priority={false}
              aspectRatio="160/85"
              width={160}
              height={85}
              sizes="160px"
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}

export default ProductGallery;
