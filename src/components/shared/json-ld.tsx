interface JsonLdProps {
  data: Record<string, unknown>;
}

/**
 * Renders server-side structured data. `<` is escaped so a string inside the
 * payload can never close the script tag early.
 */
export function JsonLd({ data }: JsonLdProps) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
