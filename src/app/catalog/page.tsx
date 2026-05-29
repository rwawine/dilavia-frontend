import { permanentRedirect } from "next/navigation";
import { fetchRootCategoryPages } from "@/services/categoryPage";

export const dynamic = "force-static";

/**
 * Общего каталога больше нет. Любой заход на /catalog ведёт на первую
 * корневую категорию из CMS (наименьший sortOrder). Это нужно для SEO:
 * раньше /catalog был "пустой" дублирующей страницей.
 */
export default async function CatalogPage() {
  const categories = await fetchRootCategoryPages();
  const target = categories[0]?.slug ?? "divany";
  permanentRedirect(`/catalog/${target}`);
}
