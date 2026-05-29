/**
 * BreadcrumbList + WebPage JSON-LD для страницы «Доставка».
 * Title/description — в page.tsx через CMS (page.seo).
 */
import { APP_CONFIG } from "@/config/app.config";

export default function DeliveryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const url = `${APP_CONFIG.baseUrl}/delivery`;
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Главная", item: `${APP_CONFIG.baseUrl}/` },
      { "@type": "ListItem", position: 2, name: "Доставка", item: url },
    ],
  };
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Доставка и оплата",
    url,
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      {children}
    </>
  );
}
