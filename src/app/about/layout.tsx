/**
 * BreadcrumbList + WebPage JSON-LD для страницы «О компании».
 * Title/description берётся в page.tsx через generateMetadata из CMS (about.seo).
 */
import { APP_CONFIG } from "@/config/app.config";

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const url = `${APP_CONFIG.baseUrl}/about`;
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Главная",
        item: `${APP_CONFIG.baseUrl}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "О компании",
        item: url,
      },
    ],
  };
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `О компании ${APP_CONFIG.name}`,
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
