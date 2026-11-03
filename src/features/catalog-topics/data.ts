import { getSafe } from "@/lib/strapi/client";
import { REVALIDATE } from "@/shared/config/revalidate";
import type { TopicCategory, TopicSofa } from "./topics";

interface RawSofa {
  slug?: string;
  name?: string;
  description?: unknown;
  shortDescription?: unknown;
  price?: { current?: number } | null;
  subcategoryPage?: { slug?: string } | null;
  features?: Array<{ features?: string[] }> | null;
  dimension?: Array<{ width?: number | null; price?: number | null }> | null;
}

/** Товары категории с полями, по которым строятся подборки (механизм, размеры, описание). */
export async function fetchTopicItems(category: TopicCategory): Promise<TopicSofa[]> {
  const res = await getSafe<RawSofa[]>("/products", {
    params: {
      filters: { categoryPage: { slug: { $eq: category } } },
      fields: ["name", "slug", "description", "shortDescription"],
      populate: {
        price: { fields: ["current"] },
        subcategoryPage: { fields: ["slug"] },
        features: true,
        dimension: true,
      },
      pagination: { pageSize: 100 },
    },
    next: { revalidate: REVALIDATE.MEDIUM, tags: ["products", "catalog-topics"] },
  });

  return (res?.data ?? [])
    .filter((p): p is RawSofa & { slug: string } => !!p.slug)
    .map((p) => {
      const feats = (p.features ?? []).flatMap((f) => f.features ?? []);
      const mech = feats.find((x) => /механизм раскладывания/i.test(x));
      return {
        slug: p.slug,
        name: p.name ?? "",
        price: p.price?.current ?? 0,
        sub: p.subcategoryPage?.slug ?? null,
        mech: mech ? (mech.split(":")[1]?.trim() ?? null) : null,
        sizes: (p.dimension ?? [])
          .filter((d) => typeof d.width === "number")
          .map((d) => ({ width: d.width as number, price: d.price ?? 0 })),
        text: JSON.stringify([p.description, p.shortDescription, feats]).toLowerCase(),
      };
    });
}

export async function getTopicItems(topic: {
  category: TopicCategory;
  pick: (s: TopicSofa) => boolean;
}) {
  const all = await fetchTopicItems(topic.category);
  return all.filter(topic.pick).sort((a, b) => a.price - b.price);
}
