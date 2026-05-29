/**
 * Product Card utility functions
 * Helper functions for image handling in ProductCard component
 */

const DEFAULT_IMAGE = "/images/no-image.png";

/**
 * Normalizes an image path to ensure it's a valid URL
 * - If path starts with http/https, returns as-is
 * - If path is relative without leading slash, adds leading slash
 * - If path is empty or invalid, returns default placeholder
 * @param src - Image source path
 * @returns Normalized image path
 */
export function normalizeImagePath(src: string | undefined): string {
  if (!src || typeof src !== "string") {
    return DEFAULT_IMAGE;
  }
  if (src.startsWith("http://") || src.startsWith("https://")) return src;
  if (src.startsWith("/")) return src;
  return "/" + src;
}

/**
 * Gets the main image path for a product
 * Returns first valid image or default placeholder
 * @param images - Array of product image URLs
 * @returns Normalized main image path
 */
export function getMainImage(images: string[] | undefined): string {
  if (
    Array.isArray(images) &&
    images.length > 0 &&
    typeof images[0] === "string" &&
    images[0]
  ) {
    return normalizeImagePath(images[0]);
  }
  return DEFAULT_IMAGE;
}

/**
 * Gets up to 3 images for hover gallery display
 * Filters out invalid images and normalizes paths
 * @param images - Array of product image URLs
 * @returns Array of normalized image paths (max 3)
 */
export function getHoverImages(images: string[] | undefined): string[] {
  if (!Array.isArray(images) || images.length === 0) {
    return [getMainImage(images)];
  }
  const allImages = images
    .filter((img) => img && typeof img === "string")
    .slice(0, 3)
    .map(normalizeImagePath);
  return allImages.length > 0 ? allImages : [getMainImage(images)];
}

/**
 * Converts a relative image path to absolute URL
 * @param imagePath - Image path (relative or absolute)
 * @param baseUrl - Base URL to prepend for relative paths
 * @returns Absolute image URL
 */
export function getAbsoluteImageUrl(
  imagePath: string,
  baseUrl: string = "https://dilavia.by",
): string {
  if (imagePath.startsWith("http")) {
    return imagePath;
  }
  return `${baseUrl}${imagePath}`;
}
