/**
 * Layout с JSON-LD для страницы «Контакты». Title/description берётся в page.tsx
 * через generateMetadata из CMS (page.seo).
 */
import { APP_CONFIG } from "@/config/app.config";
import { JsonLd } from "@/shared/seo/JsonLd";

export default function ContactsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const url = `${APP_CONFIG.baseUrl}/contacts`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Контакты",
    url,
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Главная", item: `${APP_CONFIG.baseUrl}/` },
        { "@type": "ListItem", position: 2, name: "Контакты", item: url },
      ],
    },
  };

  return (
    <>
      <JsonLd data={structuredData} />
      {children}
    </>
  );
}
