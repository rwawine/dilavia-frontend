import React from "react";
import { Product } from "@/entities/product";
import { APP_CONFIG } from "@/config/app.config";

interface ProductMicrodataProps {
    product: Product;
    absoluteImageUrl: string;
}

export function ProductMicrodata({ product, absoluteImageUrl }: ProductMicrodataProps): React.JSX.Element {
    const name = product.name || "Без названия";
    const slug = product.slug || "";
    const canonicalUrl = `${APP_CONFIG.baseUrl}/catalog/${slug}`;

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
                itemType="http://schema.org/Offer"
                style={{ display: "none" }}
            >
                <meta itemProp="priceCurrency" content="BYN" />
                <meta itemProp="price" content={String(product.price.current)} />
                <link itemProp="availability" href="http://schema.org/InStock" />
                <meta itemProp="url" content={canonicalUrl} />
            </div>
        </>
    );
}
