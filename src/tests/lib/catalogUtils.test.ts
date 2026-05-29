import { describe, it, expect } from "vitest";
import { filterProducts, sortProducts } from "@/features/catalog/lib/catalogUtils";
import { Product } from "@/entities/product";
import { FilterState } from "@/types/catalog";

// Mock product data
const mockProducts: Product[] = [
  {
    id: "194",
    documentId: "nen7cw5t9ah5t8qgfxc7cioe",
    name: "Прямой диван «Klaus»",
    slug: "pryamoi-divan-klaus",
    description: "Большой и гостеприимный диван «Klaus»\n\nПрямой модульный диван «Klaus» — это настоящая находка для больших семей и любителей принимать гостей Его внушительная длина (3.5 метра) и огромное спальное место делают его центром любой гостиной Спокойный бежевый цвет универсален и создает атмосферу тепла и уюта",
    price: { current: 1500, old: null },
    category: { code: "sofas", name: "Диваны" },
    subcategory: { code: "straight-sofas", name: "Прямые диваны" },
    popularity: 5,
    images: ["https://res.cloudinary.com/dgy7vgpri/image/upload/v1768348715/1_8b9d70708f.png"],
    dimensions: [],
    availability: "Под заказ",
    manufacturing: "До 35 рабочих дней",
    style: "Современный",
    color: "Бежевый",
    country: "Беларусь",
    warranty: "18 месяцев",
  },
  {
    id: "2",
    name: "Диван Классик",
    slug: "divan-classic",
    price: { current: 2000, old: null },
    category: { code: "sofas", name: "Диваны" },
    subcategory: { code: "straight-sofas", name: "Прямые диваны" },
    popularity: 4.8,
    images: [],
    dimensions: [],
  },
  {
    id: "3",
    name: "Кресло Комфорт",
    slug: "kreslo-comfort",
    price: { current: 800, old: null },
    category: { code: "chairs", name: "Кресла" },
    subcategory: { code: "armchairs", name: "Кресла" },
    popularity: 4.2,
    images: [],
    dimensions: [],
  },
  {
    id: "4",
    name: "Кровать Люкс",
    slug: "krovat-lux",
    price: { current: 3000, old: null },
    category: { code: "beds", name: "Кровати" },
    subcategory: { code: "double-beds", name: "Двуспальные кровати" },
    popularity: 4.9,
    images: [],
    dimensions: [],
  },
] as unknown as Product[];

describe("filterProducts", () => {
  describe("category filtering", () => {
    it("should return all products when no filters", () => {
      const filters: FilterState = {};
      const result = filterProducts(mockProducts, filters);
      expect(result).toHaveLength(4);
    });

    it("should filter by category", () => {
      const filters: FilterState = { category: ["sofas"] };
      const result = filterProducts(mockProducts, filters);
      expect(result).toHaveLength(2);
      expect(result.every((p) => p.category?.code === "sofas")).toBe(true);
    });

    it("should filter by multiple categories", () => {
      const filters: FilterState = { category: ["sofas", "chairs"] };
      const result = filterProducts(mockProducts, filters);
      expect(result).toHaveLength(3);
    });

    it("should filter by subcategory", () => {
      const filters: FilterState = { subcategory: ["straight-sofas"] };
      const result = filterProducts(mockProducts, filters);
      expect(result).toHaveLength(2);
      expect(result[0].name).toBe("Прямой диван «Klaus»");
    });
  });

  describe("price filtering", () => {
    it("should filter by minimum price", () => {
      const filters: FilterState = { priceRange: [1000, 100000] };
      const result = filterProducts(mockProducts, filters);
      expect(result.every((p) => p.price.current >= 1000)).toBe(true);
    });

    it("should filter by maximum price", () => {
      const filters: FilterState = { priceRange: [0, 1000] };
      const result = filterProducts(mockProducts, filters);
      expect(result.every((p) => p.price.current <= 1000)).toBe(true);
    });

    it("should filter by price range", () => {
      const filters: FilterState = { priceRange: [1000, 2000] };
      const result = filterProducts(mockProducts, filters);
      expect(
        result.every((p) => p.price.current >= 1000 && p.price.current <= 2000),
      ).toBe(true);
    });
  });

  describe("combined filters", () => {
    it("should apply category and price filters together", () => {
      const filters: FilterState = {
        category: ["sofas"],
        priceRange: [0, 1600],
      };
      const result = filterProducts(mockProducts, filters);
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe("Прямой диван «Klaus»");
    });
  });
});

describe("sortProducts", () => {
  it("should sort by price ascending (cheap)", () => {
    const products = [...mockProducts];
    sortProducts(products, "cheap");
    expect(products[0].price.current).toBeLessThanOrEqual(
      products[1].price.current,
    );
    expect(products[1].price.current).toBeLessThanOrEqual(
      products[2].price.current,
    );
  });

  it("should sort by price descending (expensive)", () => {
    const products = [...mockProducts];
    sortProducts(products, "expensive");
    expect(products[0].price.current).toBeGreaterThanOrEqual(
      products[1].price.current,
    );
  });

  it("should sort by popularity", () => {
    const products = [...mockProducts];
    sortProducts(products, "popularity");
    expect(products[0].popularity).toBeGreaterThanOrEqual(
      products[1].popularity || 0,
    );
  });

  it("should sort by name", () => {
    const products = [...mockProducts];
    sortProducts(products, "name");
    expect(
      products[0].name.localeCompare(products[1].name),
    ).toBeLessThanOrEqual(0);
  });

  it("should sort by new (ID descending)", () => {
    const products = [...mockProducts];
    sortProducts(products, "new");
    expect(Number(products[0].id)).toBeGreaterThan(Number(products[1].id));
  });
});
