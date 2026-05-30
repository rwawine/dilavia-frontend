/**
 * Секция главной `sections.faq` — переиспользует виджет FAQ (с FAQPage schema.org).
 * Ответы в CMS могут быть rich-text (blocks) → приводим к строке для виджета.
 */

import { Container } from "@/shared/ui/Container";
import { blocksToText } from "@/lib/api/helpers";
import { FAQ } from "@/widgets/faq-section/FAQ";

export function HomeFaqSection({
  title,
  items,
  anchor,
}: {
  title?: string;
  items?: Array<{ question: string; answer: unknown }> | null;
  anchor?: string;
}) {
  const mapped = (items ?? [])
    .filter((i) => i?.question)
    .map((i) => ({
      question: i.question,
      answer:
        typeof i.answer === "string"
          ? i.answer
          : Array.isArray(i.answer)
            ? blocksToText(i.answer)
            : "",
    }))
    .filter((i) => i.answer);

  if (mapped.length === 0) return null;

  return (
    <Container as="section" id={anchor}>
      <FAQ items={mapped} title={title} />
    </Container>
  );
}
