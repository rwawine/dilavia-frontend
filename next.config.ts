import type { NextConfig } from "next";
import withSerwistInit from "@serwist/next";

const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

const nextConfig: NextConfig = {
  // Build ID из git SHA (или хеша билда по умолчанию при null). Статичный
  // 'build-v3' приводил к коллизии URL чанков/precache между деплоями
  // (риск отдачи устаревших ассетов и stale service worker).
  generateBuildId: async () =>
    process.env.GIT_SHA ||
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.SOURCE_COMMIT ||
    null,
  compress: true,
  poweredByHeader: false, // Security and slight byte saving
  reactStrictMode: true,
  transpilePackages: ["@number-flow/react", "number-flow"],


  // Performance: aggressive caching for static assets
  assetPrefix: process.env.NODE_ENV === 'production' ? undefined : undefined,
  basePath: '',

  images: {
    remotePatterns: [
      {
        // Cloudinary (провайдер загрузки Strapi). Не привязываемся к конкретному
        // cloud_name в pathname — иначе при смене CLOUDINARY_NAME все картинки
        // отдают next/image 400. Достаточно ограничить хостом.
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/**',
      },
      {
        // Домен Strapi-админки: на случай медиа, отданных не через Cloudinary
        // (локальный upload, favicon и т.п.).
        protocol: 'https',
        hostname: 'admin.dilavia.by',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'dilavia.by',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '',
        pathname: '/**',
      },
    ],
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
    // SVG разрешён ОСОЗНАННО: CMS-логотипы/иконки оплаты могут быть .svg.
    // XSS-риск нейтрализован строгим image-CSP ниже (script-src 'none'; sandbox)
    // — это рекомендованный Next.js безопасный паттерн для SVG из доверенного
    // источника (Cloudinary/собственный Strapi). Не отключаем, чтобы не сломать
    // SVG-медиа из админки.
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },

  experimental: {
    optimizePackageImports: [
      '@next/font',
      'framer-motion',
      '@fancyapps/ui',
      'firebase',
      'zod',
      'lucide-react',
      'date-fns', // Common heavy lib if used
    ],
    // serverActions: true, // Enabled by default in Next 14+
  },

  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? { exclude: ['error'] } : false,
  },

  // Канонизация хоста: www → апекс (https://dilavia.by) одним 301-редиректом.
  // Apex — единственный канонический хост (совпадает с canonical/hreflang/OG).
  // http→https закрывает nginx; этот редирект гарантирует отсутствие www-дублей
  // независимо от инфраструктуры. trailingSlash оставляем дефолтным (без слеша).
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.dilavia.by' }],
        destination: 'https://dilavia.by/:path*',
        permanent: true,
      },
      // Старые адреса из Search Console («ложная 404»): ведём на ближайший актуальный раздел.
      { source: '/catalog/armchairs', destination: '/catalog/kresla', permanent: true },
      { source: '/catalog/krovati/kids-tables', destination: '/catalog/krovati', permanent: true },
      { source: '/catalog/armchair', destination: '/catalog/kresla', permanent: true },
      // Статья про кредит 4% открывалась без /blog/ — ведём на реальный адрес (по ней идёт трафик из Google).
      {
        source: '/kredit-4-procenta-na-myagkuyu-mebel',
        destination: '/blog/kredit-4-procenta-na-myagkuyu-mebel',
        permanent: true,
      },
      // Старые адреса товаров из Search Console (404): ведём на актуальную карточку или раздел.
      {
        source: '/catalog/uglovoi-divan-klaus',
        destination: '/catalog/divany/pryamoi-divan-klaus',
        permanent: true,
      },
      {
        source: '/product/pryamoi-divan-bosfor',
        destination: '/catalog/divany/pryamoi-divan-bosfor',
        permanent: true,
      },
      // Снятые с продажи модели: ведём в раздел той же категории.
      { source: '/catalog/pryamoi-divan-accordion', destination: '/catalog/divany/pryamye', permanent: true },
      { source: '/catalog/divany/pryamoi-divan-accordion', destination: '/catalog/divany/pryamye', permanent: true },
      { source: '/catalog/uglovoi-divan-rowan', destination: '/catalog/divany/uglovye', permanent: true },
      { source: '/catalog/divany/uglovoi-divan-rowan', destination: '/catalog/divany/uglovye', permanent: true },
    ];
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            // HSTS: форсируем HTTPS на 2 года + preload. Дублирует возможную
            // настройку nginx, но гарантирует заголовок независимо от инфраструктуры.
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          },
          // Permissions Policy for better security/performance hints
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()'
          }
        ],
      },
      {
        // Cache static assets (images, fonts, etc.)
        source: '/images/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable'
          }
        ],
      },
      {
        // Next.js specific static files
        source: '/_next/static/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable'
          }
        ]
      }
    ];
  },

  webpack: (config) => {
    // Custom webpack config if needed, but keeping it minimal for Next.js defaults
    return config;
  },
};

const withSerwist = withSerwistInit({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
  disable: process.env.NODE_ENV === "development",
});

export default withBundleAnalyzer(withSerwist(nextConfig));
