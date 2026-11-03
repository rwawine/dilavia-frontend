import type { Metadata, Viewport } from "next";
import { APP_CONFIG } from "./app.config";

export const SEO_CONFIG = {
    title: {
        default: "Купить диван в Минске недорого, каталог диванов с ценами и фото",
        template: `%s | ${APP_CONFIG.name}`,
    },
    description:
        "Диваны от производителя №1 🛋️ Купить диван в Минске от Dilavia недорого с доставкой по РБ ⭐ Большой каталог мягкой мебели с фото и ценами ✔️ Скидки до 50% ☝ Беспроцентная рассрочка",
    keywords: [
        "купить диван Минск",
        "диваны в Минске недорого",
        "каталог диванов",
        "мягкая мебель цены",
        "диваны от производителя",
        "беспроцентная рассрочка",
        "доставка мебели РБ",
        "Dilavia",
        "мебель Минск",
        "купить кровать Минск",
        "угловой диван",
        "прямой диван",
    ],
    locale: "ru_RU",
    alternateLocale: "ru_BY",
    openGraph: {
        type: "website",
        siteName: APP_CONFIG.name,
        images: [
            {
                url: `${APP_CONFIG.baseUrl}/images/background.png`,
                width: 1200,
                height: 630,
                alt: `${APP_CONFIG.name} - Мебельная фабрика`,
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        site: "@dilavia_by",
        creator: "@dilavia_by",
    },
    // SVG + PNG ≥120×120: Яндекс Вебмастер не принимает значок меньше 120×120.
    icons: {
        icon: [
            { url: "/icon.svg", type: "image/svg+xml" },
            { url: "/icon-182.png", type: "image/png", sizes: "182x182" },
        ],
        shortcut: "/icon-182.png",
        apple: "/icon-182.png",
    },
} as const;

export const DEFAULT_VIEWPORT: Viewport = {
    themeColor: "#ffffff",
    width: "device-width",
    initialScale: 1,
    // Масштабирование разрешено (доступность: maximum-scale=1 / user-scalable=no
    // мешают людям с плохим зрением и помечаются Lighthouse как ошибка).
};

export const DEFAULT_METADATA: Metadata = {
    title: SEO_CONFIG.title,
    description: SEO_CONFIG.description,
    keywords: [...SEO_CONFIG.keywords], // Spread to make mutable
    authors: [{ name: APP_CONFIG.name }],
    creator: APP_CONFIG.name,
    metadataBase: new URL(APP_CONFIG.baseUrl),
    openGraph: {
        ...SEO_CONFIG.openGraph,
        locale: SEO_CONFIG.locale,
        alternateLocale: [SEO_CONFIG.alternateLocale],
        url: APP_CONFIG.baseUrl,
        title: SEO_CONFIG.title.default,
        description: SEO_CONFIG.description,
        images: [...SEO_CONFIG.openGraph.images], // Spread to make mutable
    },
    twitter: {
        ...SEO_CONFIG.twitter,
        title: `${APP_CONFIG.name} — ${SEO_CONFIG.description.split(".")[0]}`,
        description: SEO_CONFIG.description,
        images: [...(SEO_CONFIG.openGraph.images || [])],
    },
    icons: { ...SEO_CONFIG.icons, icon: [...SEO_CONFIG.icons.icon] },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
        },
    },
    alternates: {
        canonical: "/",
    },
    formatDetection: {
        email: false,
        address: false,
        telephone: false,
    },
    appleWebApp: {
        capable: true,
        statusBarStyle: "default",
        title: APP_CONFIG.name,
    },
    other: {
        "geo.region": "BY-HM",
        "geo.placename": "Минск",
        "geo.position": "53.902284;27.561831",
        ICBM: "53.902284, 27.561831",
    },
};
