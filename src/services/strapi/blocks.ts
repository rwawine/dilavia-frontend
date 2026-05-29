/**
 * Утилиты для извлечения блоков из dynamic zone `page.blocks`.
 * Используются на существующих страницах, чтобы взять только нужный блок (FAQ, карта, форма)
 * и отрисовать его существующим UI-компонентом — без построения универсального BlockRenderer'а,
 * который мог бы повлиять на дизайн.
 */

import type { BlockComponent, PageData } from "./types";

export function findBlock<T extends BlockComponent["__component"]>(
  page: PageData | null | undefined,
  component: T,
): Extract<BlockComponent, { __component: T }> | undefined {
  if (!page?.blocks) return undefined;
  return page.blocks.find((b) => b.__component === component) as
    | Extract<BlockComponent, { __component: T }>
    | undefined;
}

export function findBlocks<T extends BlockComponent["__component"]>(
  page: PageData | null | undefined,
  component: T,
): Array<Extract<BlockComponent, { __component: T }>> {
  if (!page?.blocks) return [];
  return page.blocks.filter((b) => b.__component === component) as Array<
    Extract<BlockComponent, { __component: T }>
  >;
}

/**
 * Strapi `blocks` field — массив узлов. Извлекаем плоский текст для случаев,
 * когда нужен plain-string (например, для answer в FAQ-аккордеоне).
 */
export function blocksToPlainText(nodes: unknown): string {
  if (!Array.isArray(nodes)) {
    if (typeof nodes === "string") return nodes;
    return "";
  }
  const out: string[] = [];
  const walk = (n: unknown) => {
    if (!n || typeof n !== "object") return;
    const node = n as { text?: unknown; children?: unknown };
    if (typeof node.text === "string") out.push(node.text);
    if (Array.isArray(node.children)) node.children.forEach(walk);
  };
  nodes.forEach(walk);
  return out.join("").trim();
}
