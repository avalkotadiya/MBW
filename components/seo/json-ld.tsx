/**
 * Renders a JSON-LD <script> tag. Data is server-built and not user-derived,
 * so serialising it here is safe.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
