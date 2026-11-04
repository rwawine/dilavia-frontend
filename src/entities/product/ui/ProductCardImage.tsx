"use client";

import { buildProductImageAlt } from "@/lib/product-seo";
import React from "react";
import Link from "next/link";
import { OptimizedImage } from "@/shared/ui";
import { BestsellerBadge } from "./ProductCardBadge";
import { FavoritesButton } from "./ProductCardFavorites";
import styles from "./ProductCard.module.css";
import { useProductCardContext } from "./ProductCardContext";
import { getProductUrl } from "@/lib/catalog/product-url";

export function ProductCardImage() {
    const { product, priority, gallery, isBestseller } = useProductCardContext();
    const { currentImageIndex, hoverImages, showPagination, imageWrapperRef, handlers } = gallery;

    return (
        <div
            className={styles.imageLink}
            onMouseEnter={handlers.handleMouseEnter}
            onMouseLeave={handlers.handleMouseLeave}
        >
            <div
                ref={imageWrapperRef}
                className={styles.imageWrapper}
                onMouseMove={handlers.handleMouseMove}
            >
                {hoverImages.map((imageSrc, index) => {
                    // Only render the image if it's the current one (default 0) 
                    // or if it's the first image (for LCP/SSR consistency)
                    // This prevents downloading and rendering 5+ images per product in the grid
                    const isVisible = index === currentImageIndex || index === 0;
                    if (!isVisible && !gallery.isHovered) return null;

                    return (
                        <OptimizedImage
                            key={imageSrc}
                            src={imageSrc}
                            alt={buildProductImageAlt(product.name, product.color, index, hoverImages.length)}
                            width={400}
                            height={300}
                            aspectRatio="4/3"
                            className={`${styles.image} ${index === currentImageIndex
                                ? styles.imageActive
                                : styles.imageHidden
                                }`}
                            priority={priority && index === 0}
                            quality={75}
                            sizes="(max-width: 480px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                            onError={() => handlers.handleImageError(imageSrc)}
                        />
                    );
                })}
                <Link 
                    href={getProductUrl(product)} 
                    style={{ position: 'absolute', inset: 0, zIndex: 1 }} 
                    aria-label={product.name} 
                    onClick={() => window.scrollTo({ top: 0, left: 0, behavior: "instant" })}
                />
                {isBestseller && <BestsellerBadge />}
                <FavoritesButton product={product} />
                {showPagination && (
                    <div className={styles.pagination}>
                        {hoverImages.map((_, index) => (
                            <div
                                key={index}
                                className={`${styles.paginationDot} ${index === currentImageIndex ? styles.paginationDotActive : ""
                                    }`}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
