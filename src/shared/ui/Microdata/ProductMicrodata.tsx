import React from "react";
import { Product } from "@/entities/product";
import { APP_CONFIG } from "@/config/app.config";
import { getProductUrl } from "@/lib/catalog/product-url";
import { mapAvailability } from "@/lib/seo/schemas";

interface ProductMicrodataProps {
    product: Product;
    absoluteImageUrl: string;
}

export function ProductMicrodata({ product, absoluteImageUrl }: ProductMicrodataProps): React.JSX.Element {
    const name = product.name || "Без названия";
    // Единый builder URL товара (/catalog/<category>/<slug>), чтобы микроразметка
    // совпадала с canonical страницы. Fallback без категории — плоский /catalog/<slug>.
    const canonicalUrl = `${APP_CONFIG.baseUrl}${getProductUrl(product)}`;

    return (
        <>
            <meta itemProp="name" content={name} />
            <meta
                itemProp="description"
                content={product.description || `Купить ${name} в интернет-магазине Dilavia`}
            />
            <meta itemProp="image" content={absoluteImageUrl} />
            <link itemProp="url" href={canonicalUrl} />
            <div
                itemProp="offers"
                itemScope
                itemType="https://schema.org/Offer"
                style={{ display: "none" }}
            >
                <meta itemProp="priceCurrency" content="BYN" />
                <meta itemProp="price" content={String(product.price.current)} />
                {/* Реальный статус наличия из CMS (product.availability), без хардкода. */}
                <link itemProp="availability" href={mapAvailability(product.availability)} />
                <meta itemProp="url" content={canonicalUrl} />
            </div>
        </>
    );
}
