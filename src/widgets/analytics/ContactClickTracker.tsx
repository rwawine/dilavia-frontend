"use client";

/**
 * Делегированный трекер кликов по контактам. Один document-level слушатель
 * ловит клики по ЛЮБЫМ ссылкам tel: / wa.me / t.me / mailto: — без правок в
 * Header/Footer/MobileMenu и без onClick на каждой ссылке. Новые контактные
 * ссылки трекаются автоматически.
 *
 * Канал определяется по href, «location» — по ближайшему data-атрибуту или
 * по тегу секции (header/footer/main), чтобы в GA4 различать, откуда кликнули.
 */

import { useEffect } from "react";
import { trackContactClick, type ContactChannel } from "@/lib/analytics/ecommerce";

function channelFromHref(href: string): ContactChannel | null {
  const h = href.toLowerCase();
  if (h.startsWith("tel:")) return "phone";
  if (h.startsWith("mailto:")) return "email";
  if (h.includes("wa.me") || h.includes("whatsapp")) return "whatsapp";
  if (h.includes("t.me") || h.includes("telegram")) return "telegram";
  return null;
}

function locationFromElement(el: Element): string | undefined {
  if (el.closest("header")) return "header";
  if (el.closest("footer")) return "footer";
  if (el.closest("[data-checkout]")) return "checkout";
  return "page";
}

export function ContactClickTracker() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const target = e.target as Element | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const channel = channelFromHref(anchor.getAttribute("href") ?? "");
      if (!channel) return;
      trackContactClick(channel, locationFromElement(anchor));
    }
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
