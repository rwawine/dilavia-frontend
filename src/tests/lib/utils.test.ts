import { describe, it, expect } from "vitest";
import {
  formatPrice,
  formatDate,
  formatDateTime,
  truncateText,
  generateSlug,
  formatFileSize,
  formatPhone,
  isValidEmail,
  isValidPhone,
  generateId,
  isEmpty,
} from "@/shared/lib/utils";

describe("formatPrice", () => {
  it("should format price with BYN currency", () => {
    expect(formatPrice(1500)).toMatch(/BYN|Br/);
    expect(formatPrice(1500)).toContain("1");
  });

  it("should handle zero price", () => {
    expect(formatPrice(0)).toContain("0");
    expect(formatPrice(0)).toMatch(/BYN|Br/);
  });

  it("should format large prices with separators", () => {
    const result = formatPrice(10000);
    expect(result).toMatch(/BYN|Br/);
  });
});

describe("formatDate", () => {
  it("should format Date object", () => {
    const date = new Date(2025, 0, 15); // January 15, 2025
    const result = formatDate(date);
    expect(result).toContain("2025");
    expect(result).toContain("15");
  });

  it("should format date string", () => {
    const result = formatDate("2025-01-15");
    expect(result).toContain("2025");
  });
});

describe("formatDateTime", () => {
  it("should include time in format", () => {
    const date = new Date(2025, 0, 15, 14, 30);
    const result = formatDateTime(date);
    expect(result).toContain("2025");
    expect(result).toContain("15");
  });
});

describe("truncateText", () => {
  it("should not truncate text shorter than maxLength", () => {
    expect(truncateText("Hello", 10)).toBe("Hello");
  });

  it("should truncate and add ellipsis", () => {
    expect(truncateText("Hello World", 5)).toBe("Hello...");
  });

  it("should return exact length when text equals maxLength", () => {
    expect(truncateText("Hello", 5)).toBe("Hello");
  });
});

describe("generateSlug", () => {
  it("should convert to lowercase", () => {
    expect(generateSlug("Hello World")).toBe("hello-world");
  });

  it("should transliterate Cyrillic", () => {
    expect(generateSlug("Привет")).toBe("privet");
  });

  it("should replace spaces with hyphens", () => {
    expect(generateSlug("hello world")).toBe("hello-world");
  });

  it("should remove special characters", () => {
    expect(generateSlug("hello! world?")).toBe("hello-world");
  });

  it("should handle multiple spaces", () => {
    expect(generateSlug("hello   world")).toBe("hello-world");
  });
});

describe("formatFileSize", () => {
  it("should format bytes", () => {
    expect(formatFileSize(500)).toBe("500 Б");
  });

  it("should format kilobytes", () => {
    expect(formatFileSize(1024)).toBe("1 КБ");
  });

  it("should format megabytes", () => {
    expect(formatFileSize(1024 * 1024)).toBe("1 МБ");
  });

  it("should handle zero", () => {
    expect(formatFileSize(0)).toBe("0 Б");
  });
});

describe("formatPhone", () => {
  it("should format Russian phone", () => {
    const result = formatPhone("79001234567");
    expect(result).toContain("+7");
  });

  it("should format Belarusian phone", () => {
    const result = formatPhone("375291234567");
    expect(result).toContain("+375");
  });

  it("should return original for unrecognized format", () => {
    expect(formatPhone("12345")).toBe("12345");
  });
});

describe("isValidEmail", () => {
  it("should validate correct email", () => {
    expect(isValidEmail("test@example.com")).toBe(true);
  });

  it("should reject invalid email", () => {
    expect(isValidEmail("invalid")).toBe(false);
    expect(isValidEmail("@example.com")).toBe(false);
    expect(isValidEmail("test@")).toBe(false);
  });
});

describe("isValidPhone", () => {
  it("should validate correct phone length", () => {
    expect(isValidPhone("375291234567")).toBe(true);
    expect(isValidPhone("79001234567")).toBe(true);
  });

  it("should reject too short phone", () => {
    expect(isValidPhone("12345")).toBe(false);
  });

  it("should ignore non-digit characters", () => {
    expect(isValidPhone("+375 (29) 123-45-67")).toBe(true);
  });
});

describe("generateId", () => {
  it("should generate unique IDs", () => {
    const id1 = generateId();
    const id2 = generateId();
    expect(id1).not.toBe(id2);
  });

  it("should return string", () => {
    expect(typeof generateId()).toBe("string");
  });
});

describe("isEmpty", () => {
  it("should return true for null", () => {
    expect(isEmpty(null)).toBe(true);
  });

  it("should return true for undefined", () => {
    expect(isEmpty(undefined)).toBe(true);
  });

  it("should return true for empty string", () => {
    expect(isEmpty("")).toBe(true);
  });

  it("should return true for empty array", () => {
    expect(isEmpty([])).toBe(true);
  });

  it("should return true for empty object", () => {
    expect(isEmpty({})).toBe(true);
  });

  it("should return false for non-empty values", () => {
    expect(isEmpty("hello")).toBe(false);
    expect(isEmpty([1])).toBe(false);
    expect(isEmpty({ a: 1 })).toBe(false);
  });

  it("should return true for empty Map/Set", () => {
    expect(isEmpty(new Map())).toBe(true);
    expect(isEmpty(new Set())).toBe(true);
  });
});
