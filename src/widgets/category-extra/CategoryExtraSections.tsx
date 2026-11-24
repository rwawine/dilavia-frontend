import type { CategorySeoOverride } from "@/config/category-seo-overrides";

/** Дополнительные разделы SEO-текста категории (из src/config/category-seo-overrides.ts). */
export function CategoryExtraSections({
  sections,
}: {
  sections?: CategorySeoOverride["extraSections"];
}) {
  if (!sections || sections.length === 0) return null;
  return (
    <>
      {sections.map((s) => (
        <section key={s.heading}>
          <h2>{s.heading}</h2>
          <p>{s.text}</p>
        </section>
      ))}
    </>
  );
}
