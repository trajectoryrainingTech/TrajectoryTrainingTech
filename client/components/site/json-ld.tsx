/**
 * Renders a JSON-LD block as a `<script type="application/ld+json">`.
 *
 * Server component on purpose: structured data must be in the initial HTML for a crawler
 * that does not run JavaScript. `<` is escaped so a value can never close the script tag.
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Array<Record<string, unknown>> }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
