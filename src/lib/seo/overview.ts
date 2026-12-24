import { buildCanonicalUrl } from "./canonical";
import type {
  BusinessProfileData,
  FaqItem,
  RedirectRule,
  SeoSettingsData,
  TourPackage,
  TravelGuide,
} from "@/types/seo";
import type { DestinationGuide } from "@/types/destination";

export interface SeoOverviewMetrics {
  totalPublishedIndexablePages: number;
  missingTitlesCount: number;
  missingDescriptionsCount: number;
  duplicateTitlesCount: number;
  duplicateDescriptionsCount: number;
  missingCanonicalCount: number;
  missingImageAltCount: number;
  publishedDestinations: number;
  draftDestinations: number;
  publishedPackages: number;
  draftPackages: number;
  publishedGuides: number;
  draftGuides: number;
  noindexPagesCount: number;
  activeFaqsCount: number;
  activeRedirectsCount: number;
  sitemapUrl: string;
  lastUpdatedAt: string;
  warnings: Array<{ level: "warning" | "info"; message: string; path?: string }>;
}

export function computeSeoOverviewMetrics(input: {
  settings: SeoSettingsData;
  profile: BusinessProfileData;
  destinations: DestinationGuide[];
  packages: TourPackage[];
  guides: TravelGuide[];
  faqs: FaqItem[];
  redirects: RedirectRule[];
}): SeoOverviewMetrics {
  const { settings, profile, destinations, packages, guides, faqs, redirects } = input;
  const warnings: SeoOverviewMetrics["warnings"] = [];

  const titleCounts = new Map<string, number>();
  const descCounts = new Map<string, number>();

  let totalPublishedIndexablePages = 0;
  let missingTitlesCount = 0;
  let missingDescriptionsCount = 0;
  let missingCanonicalCount = 0;
  let missingImageAltCount = 0;
  let noindexPagesCount = 0;

  const inspectItem = (item: {
    path: string;
    label: string;
    title?: string;
    description?: string;
    canonical?: string;
    hasImage: boolean;
    imageAlt?: string;
    noIndex?: boolean;
  }) => {
    if (item.noIndex) {
      noindexPagesCount += 1;
    } else {
      totalPublishedIndexablePages += 1;
    }

    const t = (item.title || "").trim();
    const d = (item.description || "").trim();

    if (!t) {
      missingTitlesCount += 1;
      warnings.push({
        level: "warning",
        message: `${item.label} (${item.path}) is missing an SEO title.`,
        path: item.path,
      });
    } else {
      titleCounts.set(t.toLowerCase(), (titleCounts.get(t.toLowerCase()) || 0) + 1);
    }

    if (!d) {
      missingDescriptionsCount += 1;
      warnings.push({
        level: "warning",
        message: `${item.label} (${item.path}) is missing a meta description.`,
        path: item.path,
      });
    } else {
      descCounts.set(d.toLowerCase(), (descCounts.get(d.toLowerCase()) || 0) + 1);
    }

    const resolvedCanonical = buildCanonicalUrl(
      item.path,
      settings.siteUrl,
      item.canonical
    );
    if (!resolvedCanonical) {
      missingCanonicalCount += 1;
    }

    if (!item.hasImage || !(item.imageAlt || "").trim()) {
      missingImageAltCount += 1;
      warnings.push({
        level: "info",
        message: `${item.label} (${item.path}) is missing primary image alt text.`,
        path: item.path,
      });
    }
  };

  for (const p of settings.pages) {
    inspectItem({
      path: p.path,
      label: p.pageName,
      title: p.seo.title,
      description: p.seo.description,
      canonical: p.seo.canonicalUrl,
      hasImage: Boolean(p.seo.ogImage || settings.defaultOgImage),
      imageAlt: p.seo.ogTitle || p.seo.title || p.pageName,
      noIndex: p.seo.noIndex,
    });
  }

  for (const d of destinations) {
    if (d.published === false) continue;
    inspectItem({
      path: `/destinations/${d.slug}`,
      label: `Destination: ${d.name}`,
      title: d.seo?.title || `${d.name} Tour Packages & Travel Guide`,
      description: d.seo?.description || d.introSummary || d.tagline,
      canonical: d.seo?.canonicalUrl,
      hasImage: Boolean(d.coverImage),
      imageAlt: d.imageAlt,
      noIndex: d.seo?.noIndex,
    });
  }

  for (const pkg of packages) {
    if (!pkg.published) continue;
    inspectItem({
      path: `/packages/${pkg.slug}`,
      label: `Package: ${pkg.name}`,
      title: pkg.seo?.title || pkg.name,
      description: pkg.seo?.description || pkg.description,
      canonical: pkg.seo?.canonicalUrl,
      hasImage: Boolean(pkg.heroImage),
      imageAlt: pkg.imageAlt,
      noIndex: pkg.seo?.noIndex,
    });
  }

  for (const g of guides) {
    if (!g.published) continue;
    inspectItem({
      path: `/guides/${g.slug}`,
      label: `Guide: ${g.title}`,
      title: g.seo?.title || g.title,
      description: g.seo?.description || g.excerpt,
      canonical: g.seo?.canonicalUrl,
      hasImage: Boolean(g.featuredImage),
      imageAlt: g.imageAlt,
      noIndex: g.seo?.noIndex,
    });
  }

  let duplicateTitlesCount = 0;
  for (const [title, count] of titleCounts.entries()) {
    if (count > 1) {
      duplicateTitlesCount += 1;
      warnings.push({
        level: "warning",
        message: `Duplicate SEO title detected (${count} pages share "${title.slice(0, 60)}").`,
      });
    }
  }

  let duplicateDescriptionsCount = 0;
  for (const [desc, count] of descCounts.entries()) {
    if (count > 1) {
      duplicateDescriptionsCount += 1;
      warnings.push({
        level: "warning",
        message: `Duplicate meta description detected (${count} pages share "${desc.slice(0, 60)}").`,
      });
    }
  }

  if (!settings.googleSiteVerification) {
    warnings.push({
      level: "info",
      message: "Google Search Console HTML verification tag is not configured yet.",
    });
  }

  if (!profile.branches.some((b) => b.active && b.googleBusinessProfileUrl)) {
    warnings.push({
      level: "info",
      message: "No Google Business Profile URL linked on active office branches yet.",
    });
  }

  const timestamps = [
    settings.updatedAt,
    profile.updatedAt,
    ...destinations.map((d) => d.updatedAt || ""),
    ...packages.map((p) => p.updatedAt || ""),
    ...guides.map((g) => g.updatedAt || ""),
  ]
    .filter(Boolean)
    .sort();

  const lastUpdatedAt =
    timestamps[timestamps.length - 1] || settings.updatedAt;

  return {
    totalPublishedIndexablePages,
    missingTitlesCount,
    missingDescriptionsCount,
    duplicateTitlesCount,
    duplicateDescriptionsCount,
    missingCanonicalCount,
    missingImageAltCount,
    publishedDestinations: destinations.filter((d) => d.published !== false).length,
    draftDestinations: destinations.filter((d) => d.published === false).length,
    publishedPackages: packages.filter((p) => p.published).length,
    draftPackages: packages.filter((p) => !p.published).length,
    publishedGuides: guides.filter((g) => g.published).length,
    draftGuides: guides.filter((g) => !g.published).length,
    noindexPagesCount,
    activeFaqsCount: faqs.filter((f) => f.active).length,
    activeRedirectsCount: redirects.filter((r) => r.active).length,
    sitemapUrl: `${settings.siteUrl.replace(/\/+$/, "")}/sitemap.xml`,
    lastUpdatedAt,
    warnings,
  };
}
