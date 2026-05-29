"use client";
import React, { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import "swiper/css/navigation";
import { ProductCard } from "@/entities/product";
import { Product } from "@/entities/product";
import styles from "./PopularProduct.module.css";

interface PopularProductSwiperCoreProps {
  products: Product[];
  priority?: boolean;
  onNavigationUpdate?: (isBeginning: boolean, isEnd: boolean) => void;
}

function PopularProductSwiperCore({
  products,
  priority,
  onNavigationUpdate,
}: PopularProductSwiperCoreProps) {
  const swiperRef = useRef<SwiperType | null>(null);

  const handleSwiper = (swiper: SwiperType) => {
    swiperRef.current = swiper;
    onNavigationUpdate?.(swiper.isBeginning, swiper.isEnd);

    swiper.on("slideChange", () => {
      onNavigationUpdate?.(swiper.isBeginning, swiper.isEnd);
    });
  };

  return (
    <Swiper
      modules={[Navigation]}
      navigation={{
        nextEl: ".popular-swiper-next",
        prevEl: ".popular-swiper-prev",
      }}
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

export { PopularProductSwiperCore };
export default PopularProductSwiperCore;
