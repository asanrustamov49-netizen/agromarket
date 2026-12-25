type StructuredDataProps = { data: Record<string, unknown> };

/**
 * Описание страницы для поисковиков (schema.org). Названия вводят продавцы,
 * поэтому «<» экранируется: иначе текст мог бы закрыть тег script.
 */
export function StructuredData({ data }: StructuredDataProps) {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data });
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }}
    />
  );
}
