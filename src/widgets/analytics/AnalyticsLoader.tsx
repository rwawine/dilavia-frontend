"use client";

/**
 * Загрузчик аналитики и трекеров. Все идентификаторы приходят из CMS
 * (`site-settings.analytics`, компонент `shared.analytics`), а не хардкодятся.
 *
 * Поведение:
 *   - Скрипты грузятся отложенно — по первому взаимодействию пользователя
 *     (scroll/click/touch/keydown) или через 4 секунды. Это сохраняет прежнюю
 *     логику и не вредит метрикам производительности.
 *   - Рендерятся только те трекеры, для которых заполнен ID в админке.
 *   - При respectDoNotTrack=true и включённом DNT в браузере — ничего не грузим.
 *
 * noscript-фолбэки (GTM iframe, FB-пиксель img) рендерятся отдельно в layout
 * через <AnalyticsNoscript/>, т.к. внутри "use client"-компонента они избыточны.
 */

import Script from "next/script";
import type { AnalyticsComponent } from "@/services/strapi/types";

/**
 * Жёсткая нормализация ID трекера перед вставкой в инлайн-скрипт.
 * Разрешены только символы реальных идентификаторов (GTM-XXXX, AW-123, G-ABC,
 * 12345678). Любой посторонний символ выбрасывается — защита от инъекции в
 * генерируемый JS, даже если в CMS попал «грязный» ID.
 */
function sanitizeId(id?: string | null): string {
  return (id ?? "").replace(/[^A-Za-z0-9_-]/g, "");
}

export function AnalyticsLoader({ analytics }: { analytics?: AnalyticsComponent | null }) {
  if (!analytics) return null;

  const gtmId = sanitizeId(analytics.gtmId);
  const googleAdsId = sanitizeId(analytics.googleAdsId);
  const ga4Id = sanitizeId(analytics.ga4Id);
  const yandexMetrikaId = sanitizeId(analytics.yandexMetrikaId);
  const facebookPixelId = sanitizeId(analytics.facebookPixelId);
  // clickChatId уходит в src React-компонента (атрибут экранируется React) —
  // но нормализуем и его для единообразия.
  const clickChatId = sanitizeId(analytics.clickChatId);
  const respectDoNotTrack = analytics.respectDoNotTrack;

  // Если совсем нет ни одного ID — не рендерим загрузчик.
  const hasAny =
    gtmId || googleAdsId || ga4Id || yandexMetrikaId || facebookPixelId || clickChatId;

  // Собираем тело загрузчика только из заполненных трекеров.
  const blocks: string[] = [];
  // Тяжёлые и не срочные трекеры (Facebook Pixel, чат) грузим позже основных: по первому
  // действию человека или через 12 секунд — так они не мешают первой отрисовке.
  const secondaryBlocks: string[] = [];

  if (gtmId) {
    blocks.push(`
      (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
      new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
      j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
      'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
      })(window,document,'script','dataLayer',${JSON.stringify(gtmId)});
    `);
  }

  if (googleAdsId || ga4Id) {
    const gtagId = googleAdsId || ga4Id;
    blocks.push(`
      var gtagScript = document.createElement('script');
      gtagScript.async = true;
      gtagScript.src = 'https://www.googletagmanager.com/gtag/js?id=${gtagId}';
      document.head.appendChild(gtagScript);
      // Получатели событий из кода сайта (см. lib/analytics/ecommerce.ts → send_to).
      window.__gtagTargets = ${JSON.stringify([ga4Id, googleAdsId].filter(Boolean))};
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      window.gtag = gtag;
      gtag('js', new Date());
      ${googleAdsId ? `gtag('config', ${JSON.stringify(googleAdsId)});` : ""}
      ${
        ga4Id
          ? // Если GA4 уже подключён через GTM (Google tag), page_view шлёт GTM —
            // отключаем его здесь, иначе просмотры задваиваются. Нужен этот config,
            // чтобы gtag('event', …) из кода сайта доходили до GA4 напрямую.
            `gtag('config', ${JSON.stringify(ga4Id)}${gtmId ? ", {send_page_view: false}" : ""});`
          : ""
      }
    `);
  }

  if (yandexMetrikaId) {
    blocks.push(`
      (function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
      m[i].l=1*new Date();
      k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
      (window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
      ym(${JSON.stringify(yandexMetrikaId)}, "init", {
        clickmap:true, trackLinks:true, accurateTrackBounce:true, webvisor:true, ecommerce:"dataLayer"
      });
    `);
  }

  if (facebookPixelId) {
    secondaryBlocks.push(`
      !function(f,b,e,v,n,t,s)
      {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
      n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t,s)}(window, document,'script',
      'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', ${JSON.stringify(facebookPixelId)});
      fbq('track', 'PageView');
    `);
  }

  if (clickChatId) {
    secondaryBlocks.push(`
      var chat = document.createElement('script');
      chat.async = true;
      chat.src = 'https://script.click-chat.ru/chat.js?wid=' + ${JSON.stringify(clickChatId)};
      document.body.appendChild(chat);
    `);
  }

  const dntGuard =
    respectDoNotTrack === false
      ? ""
      : `
        var dnt = navigator.doNotTrack || window.doNotTrack || navigator.msDoNotTrack;
        if (dnt === "1" || dnt === "yes") return;
      `;

  const loader = hasAny
    ? `
      (function() {
        var loaded = false;
        function loadScripts() {
          if (loaded) return;
          loaded = true;
          ${dntGuard}
          ${blocks.join("\n")}
          // Отдаём события, накопленные до загрузки (Метрика / Facebook Pixel).
          window.__aqReady = true;
          var aq = window.__aq || [];
          window.__aq = [];
          for (var i = 0; i < aq.length; i++) { try { aq[i](); } catch (e) {} }
        }
        var events = ['scroll', 'click', 'touchstart', 'keydown'];
        events.forEach(function(e) {
          window.addEventListener(e, loadScripts, {once: true, passive: true});
        });
        setTimeout(loadScripts, 4000);

        var secondaryLoaded = false;
        function loadSecondary() {
          if (secondaryLoaded) return;
          secondaryLoaded = true;
          ${dntGuard}
          ${secondaryBlocks.join("\n")}
          window.__aqFbReady = true;
          var fq = window.__aqFb || [];
          window.__aqFb = [];
          for (var j = 0; j < fq.length; j++) { try { fq[j](); } catch (e) {} }
        }
        events.forEach(function(e) {
          window.addEventListener(e, loadSecondary, {once: true, passive: true});
        });
        setTimeout(loadSecondary, 12000);
      })();
    `
    : null;

  return (
    <>
      {loader ? (
        <Script
          id="analytics-loader"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{ __html: loader }}
        />
      ) : null}

    </>
  );
}

/**
 * noscript-фолбэки для GTM и Facebook Pixel. Рендерится в <body> layout'а.
 * Серверный компонент — без "use client".
 */
export function AnalyticsNoscript({ analytics }: { analytics?: AnalyticsComponent | null }) {
  if (!analytics) return null;
  const { gtmId, facebookPixelId } = analytics;
  return (
    <>
      {gtmId ? (
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
            height="0"
            width="0"
            title="Google Tag Manager"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
      ) : null}

      {facebookPixelId ? (
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src={`https://www.facebook.com/tr?id=${facebookPixelId}&ev=PageView&noscript=1`}
            alt=""
          />
        </noscript>
      ) : null}
    </>
  );
}
