/**
 * JSON-LD для страницы «Политика конфиденциальности».
 * Title/description — в page.tsx через generateMetadata из CMS.
 */
import { APP_CONFIG } from "@/config/app.config";

export default function PrivacyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const url = `${APP_CONFIG.baseUrl}/privacy`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Политика конфиденциальности",
    url,
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Главная", item: `${APP_CONFIG.baseUrl}/` },
        { "@type": "ListItem", position: 2, name: "Политика конфиденциальности", item: url },
      ],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      {children}
    </>
  );
}
