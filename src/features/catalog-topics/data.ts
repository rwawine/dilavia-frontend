import { getSafe } from "@/lib/strapi/client";
import { REVALIDATE } from "@/shared/config/revalidate";
import type { TopicSofa } from "./topics";

interface RawSofa {
  slug?: string;
  name?: string;
  description?: unknown;
  shortDescription?: unknown;
  price?: { current?: number } | null;
  subcategoryPage?: { slug?: string } | null;
  features?: Array<{ features?: string[] }> | null;
}

/** Диваны с полями, по которым строятся подборки (механизм, описание, подкатегория). */
export async function fetchTopicSofas(): Promise<TopicSofa[]> {
  const res = await getSafe<RawSofa[]>("/products", {
    params: {
      filters: { categoryPage: { slug: { $eq: "divany" } } },
      fields: ["name", "slug", "description", "shortDescription"],
      populate: {
        price: { fields: ["current"] },
        subcategoryPage: { fields: ["slug"] },
        features: true,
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
        text: JSON.stringify([p.description, p.shortDescription, feats]).toLowerCase(),
      };
    });
}

export async function getTopicSofas(topic: { pick: (s: TopicSofa) => boolean }) {
  const all = await fetchTopicSofas();
  return all.filter(topic.pick).sort((a, b) => a.price - b.price);
}
