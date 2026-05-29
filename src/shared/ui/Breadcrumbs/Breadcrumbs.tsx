import React from "react";
import Link from "next/link";
import { APP_CONFIG } from "@/config/app.config";
import { JsonLd } from "@/shared/seo/JsonLd";
import { BreadcrumbItem as BreadcrumbItemType } from "@/types";
import * as Breadcrumb from "./Breadcrumb";
import { RiArrowRightSLine } from "@remixicon/react";

interface BreadcrumbsProps {
  items: BreadcrumbItemType[];
  /** Если true, компонент НЕ будет генерировать JSON-LD Schema (для страниц, где Schema генерируется отдельно) */
  skipSchema?: boolean;
  className?: string;
}

export function Breadcrumbs({ items, skipSchema = false, className }: BreadcrumbsProps) {
  if (!items || items.length === 0) {
    return null;
  }

  // Генерируем структурированные данные для хлебных крошек с абсолютными URL
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: item.href?.startsWith("http")
        ? item.href
        : `${APP_CONFIG.baseUrl}${item.href}`,
    })),
  };

  return (
    <>
      {!skipSchema && <JsonLd data={structuredData} />}
      <nav aria-label="Хлебные крошки" className="w-full">
        <Breadcrumb.Root className={className}>
          {items.map((item, index) => {
            const isLast = index === items.length - 1;

            return (
              <React.Fragment key={index}>
                {index > 0 && (
                  <Breadcrumb.ArrowIcon>
                    <RiArrowRightSLine />
                  </Breadcrumb.ArrowIcon>
                )}
                <Breadcrumb.Item active={isLast} asChild={!isLast}>
                  {isLast ? (
                    item.label
                  ) : (
                    <Link href={item.href || "/"}>{item.label}</Link>
                  )}
                </Breadcrumb.Item>
              </React.Fragment>
            );
          })}
        </Breadcrumb.Root>
      </nav>
    </>
  );
}

export default Breadcrumbs;
