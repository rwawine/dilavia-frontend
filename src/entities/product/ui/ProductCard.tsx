"use client";

import React, { memo, useMemo } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Product } from "@/entities/product";
import styles from "./ProductCard.module.css";
import { useProductGallery } from "./hooks/useProductGallery";
import { useProductPricing } from "./hooks/useProductPricing";
import { useProductCart } from "./hooks/useProductCart";
import { ProductMicrodata } from "@/shared/ui/Microdata";
import { getProductUrl } from "@/lib/catalog/product-url";
import { getAbsoluteImageUrl, getMainImage } from "./ProductCard.utils";
import { ProductCardImage } from "./ProductCardImage";
import { ProductCardInfo } from "./ProductCardInfo";
import { ProductCardPrice } from "./ProductCardPrice";
import { ProductCardActions } from "./ProductCardActions";
import { BestsellerBadge } from "./ProductCardBadge";

import { ProductCardContext } from "./ProductCardContext";

// Export the hook for backward compatibility if needed, or rely on the new file imports in sub-components
export { useProductCardContext } from "./ProductCardContext";

// --- Main Component ---
interface ProductCardProps {
  product: Product;
  priority?: boolean;
  children: React.ReactNode;
}

const ProductCardBase = memo(function ProductCard({
  product,
  priority,
  children,
}: ProductCardProps) {
  const pricing = useProductPricing(product);
  const gallery = useProductGallery(product.images || []);
  const cart = useProductCart(product, pricing.selectedDimension, pricing.selectedAdditionalOptions);

  const mainImageAbsolute = useMemo(() => {
    const mainImage = getMainImage(product.images);
    return getAbsoluteImageUrl(mainImage);
  }, [product.images]);

  const isBestseller = (product.popularity || 0) > 4.5;

  const value = useMemo(() => ({
    product,
    priority,
    gallery,
    pricing,
    cart,
    mainImageAbsolute,
    isBestseller,
  }), [product, priority, gallery, pricing, cart, mainImageAbsolute, isBestseller]);

  return (
    <ProductCardContext.Provider value={value}>
      <motion.div
        className={styles.card}
        itemScope
        itemType="https://schema.org/Product"
        whileHover={{ y: 0, transition: { duration: 0.2 } }}
      >
        <ProductMicrodata
          product={product}
          absoluteImageUrl={mainImageAbsolute}
        />
        {children}
        {/* Абсолютная ссылка, которая делает всю карточку кликабельной нативно.
            Она находится в конце DOM-дерева, чтобы перекрывать картинки с z-index: 1 */}
        <Link 
          href={getProductUrl(product)}
          className={styles.cardOverlayLink} 
          aria-label={product.name} 
          scroll={true}
          onClick={() => window.scrollTo({ top: 0, left: 0, behavior: "instant" })}
        />
      </motion.div>
    </ProductCardContext.Provider>
  );
});

// --- Compound Components Association ---
export const ProductCard = Object.assign(ProductCardBase, {
  Image: ProductCardImage,
  Badge: BestsellerBadge,
  Info: ProductCardInfo,
  Price: ProductCardPrice,
  Actions: ProductCardActions,
});
