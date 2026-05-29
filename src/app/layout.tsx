import { Metadata } from "next";
import {
  rootMetadataFromCms,
  viewport as defaultViewport,
} from "@/lib/metadata";
import "./globals.css";
import Header from "@/widgets/header/Header";
import { Footer } from "@/widgets/footer/Footer";
import { ClientProviders } from "@/app/providers/ClientProviders";
import { UiStringsProvider } from "@/app/providers/UiStringsProvider";
import { CheckoutSettingsProvider } from "@/app/providers/CheckoutSettingsProvider";
import { getUiStrings } from "@/services/uiStrings";
import { getSiteSettings } from "@/services/siteSettings";
import { getCheckoutSettings } from "@/services/checkoutSettings";
import { GlobalSchema } from "@/shared/seo/GlobalSchema";
import { AnalyticsLoader, AnalyticsNoscript } from "@/widgets/analytics/AnalyticsLoader";
import { montserrat, lato } from "@/shared/config/fonts";

export const viewport = defaultViewport;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return rootMetadataFromCms(settings);
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [uiStrings, settings, checkout] = await Promise.all([
    getUiStrings(),
    getSiteSettings(),
    getCheckoutSettings(),
  ]);
  const analytics = settings.analytics;
  return (
    <html
      lang="ru"
      suppressHydrationWarning
      className={`${montserrat.variable} ${lato.variable}`}
    >
      <head>
        {/* Hreflang tags for geotargeting */}
        <link rel="alternate" hrefLang="ru-BY" href="https://dilavia.by" />
        <link rel="alternate" hrefLang="ru" href="https://dilavia.by" />
        <link rel="alternate" hrefLang="x-default" href="https://dilavia.by" />

        {/* SEO - specific robots tag for Yandex */}
        <meta name="robots" content="noyaca" />

        {/* DNS Prefetch & Preconnect for performance */}
        <link rel="dns-prefetch" href="https://admin.dilavia.by" />
        <link
          rel="preconnect"
          href="https://res.cloudinary.com"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://mc.yandex.ru" />
        <link rel="dns-prefetch" href="https://connect.facebook.net" />

        {/* Аналитика и трекеры — ID берутся из CMS (site-settings.analytics) */}
        <AnalyticsLoader analytics={analytics} />
      </head>
      <body>
        {/* noscript-фолбэки аналитики (GTM iframe, FB-пиксель) */}
        <AnalyticsNoscript analytics={analytics} />

        <GlobalSchema />
        <ClientProviders>
          <UiStringsProvider value={uiStrings}>
            <CheckoutSettingsProvider value={checkout}>
              <Header />
              <main>{children}</main>
              <Footer />
            </CheckoutSettingsProvider>
          </UiStringsProvider>
        </ClientProviders>
        {/* Click-chat и прочие трекеры рендерит <AnalyticsLoader/> по данным CMS */}
      </body>
    </html>
  );
}
