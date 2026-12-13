"use client";

import React, { useRef, useState } from "react";

import { useIsMobile } from "@/hooks/useIsMobile";
import { useScrollLock } from "@/hooks/useScrollLock";

import { ProductGallery } from "./components/ProductGallery";

import dynamic from "next/dynamic";

const RelatedProducts = dynamic(() => import("./components/RelatedProducts").then(mod => mod.RelatedProducts));
const ProductSpecsDrawer = dynamic(() => import("./components/ProductSpecsDrawer").then(mod => mod.ProductSpecsDrawer), { ssr: false });

import { Product } from "@/entities/product";
import { useProductPricing } from "@/entities/product/ui/hooks/useProductPricing";
import { useProductCart } from "@/entities/product/ui/hooks/useProductCart";
import { useFavoritesStore } from "@/entities/favorites";
import ProductOptions from "@/entities/product/ui/ProductOptions";
import styles from "./ProductDetail.module.css";
import { PageHeader } from "@/shared/ui/PageHeader";
import { getProductUrl } from "@/lib/catalog/product-url";
import { trackViewItem } from "@/lib/analytics/ecommerce";
import { ProductInfo } from "./components/ProductInfo";
import { ProductShortSpecs } from "./components/ProductShortSpecs";
import { ProductActions } from "./components/ProductActions";
import { ProductDimensions } from "./components/ProductDimensions";
import { ProductDescription } from "./components/ProductDescription";
import { buildDimensionRows } from "@/lib/product-dimensions";
import { sleepingLengthMm, sleepingVariantLabel, sleepingWidthMm } from "@/config/sleeping-place-variants";

interface ProductDetailProps {
  product: Product;
  relatedProducts: Product[];
}

export default function ProductDetail({
  product,
  relatedProducts,
}: ProductDetailProps) {
  const [mounted, setMounted] = useState(false);
  const { isInFavorites, toggleFavorite } = useFavoritesStore();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  React.useEffect(() => {
    setMounted(true);
    // Принудительно скроллим наверх при монтировании компонента нового товара.
    // Это исправляет баг Next.js App Router с сохранением скролла между динамическими роутами.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [product.id]);

  // GA4 view_item — при открытии карточки товара. `product` стабилен в рамках
  // страницы (серверный prop) и меняется только при переходе на другой товар,
  // поэтому зависимость от него корректна и не вызывает лишних срабатываний.
  React.useEffect(() => {
    trackViewItem(product);
  }, [product]);

  // Use specialized hooks from the entity layer
  const pricing = useProductPricing(product);
  const cart = useProductCart(product, pricing.selectedDimension, pricing.selectedAdditionalOptions);
  const inFavorites = mounted ? isInFavorites(product.id) : false;

  // Use custom hooks for mobile detection and scroll locking
  const isMobile = useIsMobile(767);
  useScrollLock(isDrawerOpen);

  // Закреплённая панель «цена + В корзину» на телефоне: показываем, пока основной блок кнопок вне экрана.
  const actionsRef = useRef<HTMLDivElement>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);
  React.useEffect(() => {
    const el = actionsRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyBar(!entry.isIntersecting),
      { threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [product.id]);

  const images = product?.images?.length
    ? product.images
    : ["/images/no-image.png"];

  // Компактные характеристики только по реальным полям. Артикул (внутренний ID),
  // категория и подкатегория убраны: дублируют хлебные крошки; размеры — в блоке «Размеры».
  // У некоторых моделей (Soho) спальное место зависит от выбранного размера.
  const variantSleepWidth = sleepingWidthMm(product.slug, pricing.selectedDimension);
  const sleepingPlace =
    variantSleepWidth != null
      ? { width: variantSleepWidth, length: sleepingLengthMm(product.slug) ?? product.sleepingPlace?.length ?? null }
      : product.sleepingPlace;
  const hasDimensionRows =
    buildDimensionRows(pricing.selectedDimension, sleepingPlace).length > 0;
  const shortSpecs: { label: string; value: string | number }[] = [
    { label: "Гарантия", value: product.warranty || "" },
    { label: "Цвет", value: product.color || "" },
    { label: "Страна", value: product.country || "" },
    {
      label: "Размер",
      value:
        !hasDimensionRows && pricing.selectedDimension
          ? `${pricing.selectedDimension.width}x${pricing.selectedDimension.length}`
          : "",
    },
    {
      label: "Особенности",
      value:
        product.features && product.features.length > 0
          ? product.features.join(", ")
          : "",
    },
  ].filter((spec) => spec.value !== "");

  const breadcrumbs = [
    { label: "Главная", href: "/" },
    { label: "Каталог", href: "/catalog" },
    ...(product.category
      ? [
        {
          // Каноническая category-landing, а не filter-catalog (?category=).
          // Совпадает с JSON-LD BreadcrumbList и mega-menu — единая URL-структура.
          label: product.category.name,
          href: `/catalog/${product.category.code}`,
        },
      ]
      : []),
    ...(product.subcategory && product.category
      ? [
        {
          // Вложенная подкатегория: /catalog/<category>/<subcategory>.
          label: product.subcategory.name,
          href: `/catalog/${product.category.code}/${product.subcategory.code}`,
        },
      ]
      : []),
    { label: product.name, href: getProductUrl(product) },
  ];

  // Fancybox binding is no longer needed as we use programmatic opening
  // to avoid conflicts with Swiper loop mode and hydration issues.
  //
  // Product JSON-LD НЕ рендерим здесь: единственный авторитетный источник —
  // server-компонент страницы товара ([category]/[slug]/page.tsx). Раньше было
  // два конкурирующих Product-объекта на одном URL (дубль structured data).

  return (
    <div className={styles.container}>
      <PageHeader title={product.name} breadcrumbs={breadcrumbs} />

      <div className={styles.productPage}>
        <ProductGallery
          images={images}
          productName={product.name}
          color={product.color}
          isMobile={isMobile}
        />

        <div className={styles.info}>
          <ProductInfo
            product={product}
            currentPrice={pricing.currentPrice}
            oldPrice={pricing.oldPrice}
            inFavorites={inFavorites}
            onToggleFavorite={() => toggleFavorite(product)}
          />

          <div className={styles.productOptionsContainer}>
            <ProductOptions
              dimensions={pricing.dimensions}
              onDimensionSelect={pricing.handlers.handleDimensionSelect}
              selectedDimension={pricing.selectedDimension}
              onAdditionalOptionsChange={pricing.handlers.handleAdditionalOptionsChange}
              selectedAdditionalOptions={pricing.selectedAdditionalOptions}
              getDimensionLabel={(dim) => sleepingVariantLabel(product.slug, dim)}
            />
          </div>

          <div ref={actionsRef}>
            <ProductActions
              inCart={cart.inCart}
              cartQuantity={cart.cartQuantity}
              onAddToCart={cart.handlers.handleAddToCart}
              onGoToCart={cart.handlers.navigateToCart}
              onIncrease={cart.handlers.handleIncrease}
              onDecrease={cart.handlers.handleDecrease}
              onOpenDrawer={() => setIsDrawerOpen(true)}
            />
          </div>

          <ProductDimensions
            dimension={pricing.selectedDimension}
            sleepingPlace={sleepingPlace}
            categoryCode={product.category?.code}
          />

          <ProductShortSpecs specs={shortSpecs} />

          <ProductDescription text={product.description} />

        </div>
      </div>

      <ProductSpecsDrawer
        product={product}
        dimensions={pricing.dimensions}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />

      {showStickyBar && (
        <div className={styles.stickyBar} role="region" aria-label="Покупка">
          <div className={styles.stickyPrice}>
            <span className={styles.stickyPriceLabel}>от</span>{" "}
            {Math.round(pricing.currentPrice).toLocaleString("ru-RU")} BYN
          </div>
          <button
            type="button"
            className={styles.stickyButton}
            onClick={cart.inCart ? cart.handlers.navigateToCart : cart.handlers.handleAddToCart}
          >
            {cart.inCart ? `В корзине ${cart.cartQuantity} шт.` : "В корзину"}
          </button>
        </div>
      )}

      <RelatedProducts products={relatedProducts} />
    </div>
  );
}
