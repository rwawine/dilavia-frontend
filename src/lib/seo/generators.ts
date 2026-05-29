/**
 * Product SEO Generators
 * Генерация title, description и keywords для товаров
 */

import type { Product, Material } from "@/entities/product";
import {
  categoryKeywords,
  styleKeywords,
  materialKeywords,
  localKeywords,
  extendedKeywords,
  priceKeywords,
  lsiKeywords,
  regionalKeywords,
  minskDistrictKeywords,
  brandCategoryKeywords,
  voiceSearchKeywords,
  getSeasonalKeywords,
} from "./keywords";

/**
 * Генерирует уникальный заголовок для товара
 */
export function generateProductTitle(product: Product): string {
  const { name, category, style, price } = product;

  // Базовый заголовок
  let title = name;

  // Добавляем категорию если её нет в названии
  if (category && !name.toLowerCase().includes(category.name.toLowerCase())) {
    title = `${category.name} ${name}`;
  }

  // Добавляем стиль если есть
  if (style && style !== "Современный") {
    title = `${title} в стиле ${style}`;
  }

  // Добавляем ценовую категорию
  if (price.current < 2000) {
    title = `${title} - недорого`;
  } else if (price.current > 5000) {
    title = `${title} - премиум`;
  }

  // Добавляем бренд и локацию
  title = `${title} | Dilavia - мебель в Минске`;

  return title;
}

/**
 * Генерирует описание для товара
 */
export function generateProductDescription(product: Product): string {
  const { name, price, subcategory, category, delivery, warranty } = product;

  const categoryName = subcategory?.name || category?.name || "мебель";
  let desc = `${categoryName} ${name} от фабрики Dilavia. `;

  // Добавляем цену
  desc += `Цена от ${price.current} BYN. `;

  // Добавляем доставку и гарантию
  if (delivery?.available !== false) {
    desc += `Бесплатная доставка и сборка. `;
  }

  const warrantyVal = warranty ? parseInt(warranty) : 18;
  desc += `Официальная гарантия ${warrantyVal} месяцев. `;

  // Добавляем призыв к действию
  desc += `Выбирайте качество от производителя - заказывайте онлайн на Dilavia.by!`;

  return desc;
}

/**
 * Генерирует ключевые слова для товара
 */
export function generateProductKeywords(product: Product): string[] {
  const { name, category, subcategory, style, materials, features } = product;
  const keywords = new Set<string>();

  // Добавляем название товара
  keywords.add(name.toLowerCase());

  // Добавляем категорийные ключевые слова
  if (category?.code && categoryKeywords[category.code]) {
    categoryKeywords[category.code].forEach((keyword) => keywords.add(keyword));
  }

  // Добавляем подкатегорийные ключевые слова
  if (subcategory?.name) {
    keywords.add(subcategory.name.toLowerCase());
    keywords.add(`купить ${subcategory.name.toLowerCase()}`);
  }

  // Добавляем стилевые ключевые слова
  if (style && styleKeywords[style]) {
    styleKeywords[style].forEach((keyword) => keywords.add(keyword));
  }

  // Добавляем ключевые слова по материалам
  if (materials) {
    materials.forEach((material: Material) => {
      if (materialKeywords[material.name]) {
        materialKeywords[material.name].forEach((keyword) =>
          keywords.add(keyword),
        );
      }
    });
  }

  // Добавляем ключевые слова по особенностям
  if (features) {
    features.forEach((feature) => {
      const featureKeywords = feature.toLowerCase().split(" ");
      featureKeywords.forEach((keyword) => {
        if (keyword.length > 3) keywords.add(keyword);
      });
    });
  }

  // Добавляем расширенные ключевые слова по категориям
  if (category?.code && extendedKeywords[category.code]) {
    extendedKeywords[category.code].forEach((keyword) => keywords.add(keyword));
  }

  // Добавляем брендовые ключевые слова
  if (extendedKeywords.brand) {
    extendedKeywords.brand.forEach((keyword) => keywords.add(keyword));
  }

  // Добавляем брендовые комбинации с категориями
  brandCategoryKeywords.slice(0, 5).forEach((keyword) => keywords.add(keyword));

  // Добавляем локальные ключевые слова
  localKeywords.forEach((keyword) => keywords.add(keyword));

  // Добавляем общие ключевые слова
  keywords.add("купить мебель");
  keywords.add("интернет-магазин мебели");
  keywords.add("мебель с доставкой");
  keywords.add("качественная мебель");

  // Добавляем ценовые ключевые слова
  priceKeywords.forEach((keyword) => keywords.add(keyword));

  // Добавляем LSI ключевые слова (семантически связанные)
  lsiKeywords.slice(0, 5).forEach((keyword) => keywords.add(keyword));

  // Добавляем региональные ключевые слова (основные города)
  regionalKeywords.slice(0, 5).forEach((keyword) => keywords.add(keyword));

  // Добавляем ключевые слова по районам Минска
  minskDistrictKeywords.slice(0, 3).forEach((keyword) => keywords.add(keyword));

  // Добавляем голосовые запросы (voice search)
  voiceSearchKeywords.slice(0, 2).forEach((keyword) => keywords.add(keyword));

  // Добавляем динамические сезонные ключевые слова
  getSeasonalKeywords()
    .slice(0, 3)
    .forEach((keyword) => keywords.add(keyword));

  return Array.from(keywords).slice(0, 35);
}
