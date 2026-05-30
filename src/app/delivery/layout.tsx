/**
 * BreadcrumbList + WebPage JSON-LD для страницы «Доставка».
 * Title/description — в page.tsx через CMS (page.seo).
 */
import { APP_CONFIG } from "@/config/app.config";
import { JsonLd } from "@/shared/seo/JsonLd";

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
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={structuredData} />
      {children}
    </>
  );
}
