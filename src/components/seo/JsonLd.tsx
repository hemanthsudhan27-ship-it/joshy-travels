import { serializeJsonLd } from "@/lib/seo/structured-data";

interface JsonLdProps {
  data: Record<string, unknown> | Array<Record<string, unknown>> | null | undefined;
}

export default function JsonLd({ data }: JsonLdProps) {
  if (!data) return null;
  if (Array.isArray(data) && data.length === 0) return null;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
