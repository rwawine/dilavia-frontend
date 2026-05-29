import React from "react";

/**
 * Безопасный вывод JSON-LD (structured data).
 *
 * Экранируем «<» как <, чтобы контент из CMS (имена товаров, FAQ,
 * SEO-тексты) не мог содержать `</script>` и разорвать тег — это закрывает
 * XSS-вектор при встраивании structured data через dangerouslySetInnerHTML.
 *
 * Использовать ВЕЗДЕ вместо ручного
 *   <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(x) }} />
 */
export function JsonLd({ data }: { data: unknown }) {
  if (data == null) return null;
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
