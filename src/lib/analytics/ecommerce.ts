/**
 * GA4 ecommerce-события (единая точка трекинга воронки).
 *
 * Зачем: аналитика (GA4/GTM) грузится ОТЛОЖЕННО — по первому взаимодействию
 * пользователя или через 4с (см. widgets/analytics/AnalyticsLoader.tsx). Поэтому
 * `window.gtag` может ещё не существовать в момент события (классика —
 * `view_item` при загрузке страницы товара). Чтобы события не терялись:
 *   - если `gtag` уже есть → вызываем напрямую (канонический путь GA4);
 *   - иначе → кладём gtag-команду в `dataLayer`, и gtag.js обработает очередь
 *     при инициализации (стандартный паттерн пред-инициализационной очереди).
 *
 * Валюта магазина — BYN (Минск, BY). Идентификатор товара (item_id) = slug
 * (стабильный, человекочитаемый, совпадает с SKU в Product JSON-LD).
 *
 * Примечание по GTM: если в будущем GA4 будет настроен ЧЕРЕЗ GTM (а не напрямую
 * через gtag config), события всё равно попадают в `dataLayer` и могут быть
 * проброшены кастомным триггером. Менять код фронта не нужно.
 */

import type { Product } from "@/entities/product";
import type { CartItem } from "@/entities/cart";

const CURRENCY = "BYN";
/** Максимум позиций в одном событии-списке (защита от тяжёлых payload). */
const MAX_LIST_ITEMS = 30;

export interface Ga4Item {
  item_id: string;
  item_name: string;
  item_category?: string;
  item_variant?: string;
  price?: number;
  quantity?: number;
  index?: number;
}

/**
 * Кладёт gtag-команду в dataLayer. GTM и gtag.js распознают ТОЛЬКО объект
 * `arguments` (как это делает официальный `function gtag(){dataLayer.push(arguments)}`),
 * а обычный массив игнорируют — раньше из-за этого события не доходили до GA4.
 * Не зависит от `window.gtag`: загрузчик аналитики определяет gtag внутри
 * своей функции, глобально его нет.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function gtagCommand(..._args: unknown[]): void {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const w = window as any;
  w.dataLayer = w.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  w.dataLayer.push(arguments);
}

/**
 * Очередь для Метрики и Facebook Pixel: они грузятся отложенно (см. AnalyticsLoader),
 * поэтому событие, пришедшее раньше загрузки, ждёт в `window.__aq`. Загрузчик
 * выставляет `__aqReady` и вызывает накопленное. Размер очереди ограничен.
 */
type Hook = () => void;
const MAX_QUEUE = 50;

function whenReady(fn: Hook, key: "aq" | "aqFb" = "aq"): void {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const w = window as any;
  if (w[`__${key}Ready`]) {
    try {
      fn();
    } catch {
      /* аналитика не должна ломать сайт */
    }
    return;
  }
  const q: Hook[] = (w[`__${key}`] = w[`__${key}`] || []);
  if (q.length < MAX_QUEUE) q.push(fn);
}

/** Идентификаторы JS-целей в Метрике (их нужно создать в счётчике, тип «JavaScript-событие»). */
const YM_GOALS: Record<string, string> = {
  generate_lead: "lead",
  begin_checkout: "begin_checkout",
  purchase: "purchase",
  add_to_cart: "add_to_cart",
  contact_click: "contact_click",
};

/** Стандартные события Facebook Pixel для наших событий. */
const FB_EVENTS: Record<string, string> = {
  view_item: "ViewContent",
  add_to_cart: "AddToCart",
  begin_checkout: "InitiateCheckout",
  purchase: "Purchase",
  generate_lead: "Lead",
  contact_click: "Contact",
};

function fbParams(params: Record<string, unknown>): Record<string, unknown> {
  const items = Array.isArray(params.items)
    ? (params.items as Array<{ item_id?: string; quantity?: number }>)
    : [];
  return {
    ...(params.value != null ? { value: params.value } : {}),
    ...(params.currency ? { currency: params.currency } : {}),
    ...(items.length
      ? {
          content_ids: items.map((i) => i.item_id).filter(Boolean),
          content_type: "product",
          num_items: items.reduce((n, i) => n + (i.quantity ?? 1), 0),
        }
      : {}),
  };
}

/** Дублирует событие в цели Яндекс.Метрики и в Facebook Pixel (если они подключены). */
function mirrorToPixels(name: string, params: Record<string, unknown>): void {
  const goal = YM_GOALS[name];
  const fbEvent = FB_EVENTS[name];
  if (!goal && !fbEvent) return;
  if (goal) {
    whenReady(() => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const w = window as any;
      if (typeof w.ym !== "function") return;
      const id = w.Ya?.Metrika2?.counters?.()?.[0]?.id;
      if (!id) return;
      // Список товаров в параметры цели не передаём (тяжёлый payload).
      const goalParams = { ...params };
      delete goalParams.items;
      w.ym(id, "reachGoal", goal, goalParams);
    });
  }
  if (fbEvent) {
    // Facebook Pixel грузится позже основных трекеров (см. AnalyticsLoader).
    whenReady(() => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const w = window as any;
      if (typeof w.fbq === "function") w.fbq("track", fbEvent, fbParams(params));
    }, "aqFb");
  }
}

function pushEvent(name: string, params: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  // Событие, пришедшее до загрузки аналитики (например, view_item при открытии
  // страницы), gtag.js отбрасывает: на этот момент в нём нет ни одного config.
  // Поэтому ждём, пока загрузчик подключит GA4/Ads, и только потом отправляем.
  whenReady(() => {
    // GA4 ставится через GTM, и без явного получателя gtag отправляет событие
    // только в Google Ads (подтверждено по сетевым запросам). Указываем send_to.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const targets: string[] | undefined = (window as any).__gtagTargets;
    const withTargets =
      targets?.length && params.send_to === undefined
        ? { ...params, send_to: targets }
        : params;
    gtagCommand("event", name, withTargets);
  });
  mirrorToPixels(name, params);
}

/** Конверсия Google Ads (событие `conversion` с send_to вида AW-XXXX/label). */
export function trackAdsConversion(sendTo: string): void {
  pushEvent("conversion", { send_to: sendTo });
}

export function productToItem(
  product: Product,
  opts?: { index?: number; quantity?: number; price?: number },
): Ga4Item {
  return {
    item_id: product.slug,
    item_name: product.name,
    item_category: product.category?.name,
    item_variant: product.subcategory?.name,
    price: opts?.price ?? product.price.current,
    quantity: opts?.quantity ?? 1,
    ...(opts?.index != null ? { index: opts.index } : {}),
  };
}

function cartItemToItem(it: CartItem, index: number): Ga4Item {
  const price = it.selectedDimension?.price ?? it.product.price.current;
  return {
    item_id: it.product.slug,
    item_name: it.product.name,
    item_category: it.product.category?.name,
    item_variant: it.selectedDimension?.id,
    price,
    quantity: it.quantity,
    index,
  };
}

/** Просмотр карточки товара. */
export function trackViewItem(product: Product): void {
  pushEvent("view_item", {
    currency: CURRENCY,
    value: product.price.current,
    items: [productToItem(product)],
  });
}

/** Просмотр листинга (категория/подкатегория/каталог). */
export function trackViewItemList(products: Product[], listName?: string): void {
  if (!products.length) return;
  pushEvent("view_item_list", {
    ...(listName ? { item_list_name: listName } : {}),
    items: products
      .slice(0, MAX_LIST_ITEMS)
      .map((p, i) => productToItem(p, { index: i })),
  });
}

/** Добавление в корзину (единая точка — store.addToCart). */
export function trackAddToCart(
  product: Product,
  quantity: number,
  price?: number,
): void {
  const unit = price ?? product.price.current;
  pushEvent("add_to_cart", {
    currency: CURRENCY,
    value: unit * quantity,
    items: [productToItem(product, { quantity, price: unit })],
  });
}

/** Начало оформления заказа. */
export function trackBeginCheckout(items: CartItem[], value: number): void {
  if (!items.length) return;
  pushEvent("begin_checkout", {
    currency: CURRENCY,
    value,
    items: items.map((it, i) => cartItemToItem(it, i)),
  });
}

/** Успешный заказ (единая точка — store.setOrderSubmitted). */
export function trackPurchase(args: {
  orderId: string;
  value: number;
  items: CartItem[];
}): void {
  pushEvent("purchase", {
    transaction_id: args.orderId,
    currency: CURRENCY,
    value: args.value,
    items: args.items.map((it, i) => cartItemToItem(it, i)),
  });
}

/** Заявка/лид (форма обратной связи, callback). */
export function trackGenerateLead(opts?: {
  source?: string;
  value?: number;
}): void {
  pushEvent("generate_lead", {
    currency: CURRENCY,
    ...(opts?.value != null ? { value: opts.value } : {}),
    ...(opts?.source ? { lead_source: opts.source } : {}),
  });
}

export type ContactChannel = "phone" | "whatsapp" | "telegram" | "email";

/** Клик по контакту (телефон / WhatsApp / Telegram / email). */
export function trackContactClick(
  channel: ContactChannel,
  location?: string,
): void {
  pushEvent("contact_click", {
    contact_channel: channel,
    ...(location ? { contact_location: location } : {}),
  });
}
