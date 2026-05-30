"use client";
import React, { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import { ProductCard } from "@/entities/product";
import { Product } from "@/entities/product";
import styles from "./PopularProduct.module.css";

interface PopularProductSwiperCoreProps {
  products: Product[];
  priority?: boolean;
  onSwiperReady?: (api: { slideNext(): void; slidePrev(): void }) => void;
  onNavigationUpdate?: (isBeginning: boolean, isEnd: boolean) => void;
}

function PopularProductSwiperCoreBase({
  products,
  priority,
  onSwiperReady,
  onNavigationUpdate,
}: PopularProductSwiperCoreProps) {
  const swiperRef = useRef<SwiperType | null>(null);

  const handleSwiper = (swiper: SwiperType) => {
    swiperRef.current = swiper;

    // Report navigation state
    onNavigationUpdate?.(swiper.isBeginning, swiper.isEnd);

    // Expose the swiper instance to the parent for programmatic control
    onSwiperReady?.({
      slideNext: () => swiper.slideNext(),
      slidePrev: () => swiper.slidePrev(),
    });

    swiper.on("slideChange", () => {
      onNavigationUpdate?.(swiper.isBeginning, swiper.isEnd);
    });
    swiper.on("reachBeginning", () => {
      onNavigationUpdate?.(true, swiper.isEnd);
    });
    swiper.on("reachEnd", () => {
      onNavigationUpdate?.(swiper.isBeginning, true);
    });
    swiper.on("fromEdge", () => {
      onNavigationUpdate?.(swiper.isBeginning, swiper.isEnd);
    });
  };

  return (
    <Swiper
      slidesPerView={4}
      spaceBetween={24}
      breakpoints={{
        0: { slidesPerView: 1 },
        600: { slidesPerView: 2 },
        1024: { slidesPerView: 3 },
        1400: { slidesPerView: 4 },
      }}
      className={styles.gridSlider}
      onSwiper={handleSwiper}
    >
      {products.map((product, idx) => (
        <SwiperSlide key={product.id} className={styles.gridItem}>
          <ProductCard
            product={product}
            priority={priority && idx < 4}
          >
            <ProductCard.Image />
            <ProductCard.Info>
              <ProductCard.Price />
              <ProductCard.Actions />
            </ProductCard.Info>
          </ProductCard>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}

export const PopularProductSwiperCore = React.memo(PopularProductSwiperCoreBase);
export default PopularProductSwiperCore;
