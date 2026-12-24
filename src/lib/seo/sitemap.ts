import type { MetadataRoute } from "next";
import type { SeoSettingsData, TourPackage, TravelGuide } from "@/types/seo";
import type { DestinationGuide } from "@/types/destination";
import { buildCanonicalUrl } from "./canonical";

export interface SitemapSourceData {
  settings: SeoSettingsData;
  destinations: DestinationGuide[];
  packages: TourPackage[];
  guides: TravelGuide[];
}

function parseValidDate(iso?: string): Date | undefined {
  if (!iso) return undefined;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

export function buildSitemapEntries({
  settings,
  destinations,
  packages,
  guides,
}: SitemapSourceData): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  const seen = new Set<string>();
  const baseUpdated = parseValidDate(settings.updatedAt);

  const pageMap = new Map(settings.pages.map((p) => [p.path, p]));

  const addEntry = (
    path: string,
    priority: number,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
    lastModified?: Date,
    noIndex?: boolean,
    canonicalOverride?: string
  ) => {
    if (noIndex) return;
    const url = buildCanonicalUrl(path, settings.siteUrl, canonicalOverride);
    if (seen.has(url)) return;
    seen.add(url);
    entries.push({
      url,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency,
      priority,
    });
  };

  const staticRoutes: Array<{
    path: string;
    priority: number;
    freq: MetadataRoute.Sitemap[number]["changeFrequency"];
  }> = [
    { path: "/", priority: 1.0, freq: "weekly" },
    { path: "/destinations", priority: 0.9, freq: "weekly" },
    { path: "/packages", priority: 0.9, freq: "weekly" },
    { path: "/services", priority: 0.85, freq: "monthly" },
    { path: "/guides", priority: 0.8, freq: "weekly" },
    { path: "/about", priority: 0.75, freq: "monthly" },
    { path: "/contact", priority: 0.8, freq: "monthly" },
    { path: "/reviews", priority: 0.7, freq: "monthly" },
    { path: "/gallery", priority: 0.65, freq: "monthly" },
  ];

  for (const r of staticRoutes) {
    const pageMeta = pageMap.get(r.path);
    addEntry(
      r.path,
      r.priority,
      r.freq,
      parseValidDate(pageMeta?.updatedAt) || baseUpdated,
      pageMeta?.seo?.noIndex,
      pageMeta?.seo?.canonicalUrl
    );
  }

  for (const dest of destinations) {
    if (dest.published === false) continue;
    addEntry(
      `/destinations/${dest.slug}`,
      dest.featured ? 0.9 : 0.8,
      "weekly",
      parseValidDate(dest.updatedAt) || baseUpdated,
      dest.seo?.noIndex,
      dest.seo?.canonicalUrl
    );
  }

  for (const pkg of packages) {
    if (!pkg.published) continue;
    addEntry(
      `/packages/${pkg.slug}`,
      pkg.featured ? 0.9 : 0.8,
      "weekly",
      parseValidDate(pkg.updatedAt) || baseUpdated,
      pkg.seo?.noIndex,
      pkg.seo?.canonicalUrl
    );
  }

  for (const guide of guides) {
    if (!guide.published) continue;
    addEntry(
      `/guides/${guide.slug}`,
      0.75,
      "monthly",
      parseValidDate(guide.updatedAt) || parseValidDate(guide.publishedAt) || baseUpdated,
      guide.seo?.noIndex,
      guide.seo?.canonicalUrl
    );
  }

  return entries;
}
