import type {
  BranchLocation,
  BusinessProfileData,
  TourPackage,
  TravelGuide,
} from "@/types/seo";
import type { DestinationGuide } from "@/types/destination";
import { normalizeSiteUrl } from "./config";
import { buildCanonicalUrl, toAbsoluteAssetUrl } from "./canonical";

/**
 * Safely serialize JSON-LD for embedding inside <script type="application/ld+json">.
 * Escapes characters that could prematurely terminate a script tag or break JS parsers.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function buildBranchSchema(
  branch: BranchLocation,
  profile: BusinessProfileData,
  siteUrl: string
) {
  const schema: Record<string, unknown> = {
    "@type": "TravelAgency",
    "@id": `${siteUrl}/#branch-${branch.id}`,
    name: `${profile.legalName} — ${branch.name}`,
    url: buildCanonicalUrl("/contact", siteUrl),
    telephone: branch.phones[0] || profile.primaryPhone,
    email: branch.email || profile.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: branch.addressLine,
      addressLocality: branch.locality,
      addressRegion: branch.region,
      ...(branch.postalCode ? { postalCode: branch.postalCode } : {}),
      addressCountry: branch.country || "IN",
    },
    parentOrganization: {
      "@id": `${siteUrl}/#organization`,
    },
  };

  if (
    typeof branch.latitude === "number" &&
    typeof branch.longitude === "number"
  ) {
    schema.geo = {
      "@type": "GeoCoordinates",
      latitude: branch.latitude,
      longitude: branch.longitude,
    };
  }

  if (branch.openingHours) {
    schema.openingHours = branch.openingHours;
  }
  if (branch.googleMapsUrl) {
    schema.hasMap = branch.googleMapsUrl;
  }

  return schema;
}

export function buildTravelAgencyJsonLd(
  profile: BusinessProfileData,
  siteUrlOverride?: string
) {
  const siteUrl = normalizeSiteUrl(siteUrlOverride || profile.websiteUrl);
  const activeBranches = profile.branches.filter((b) => b.active);
  const headOffice =
    activeBranches.find((b) => b.isHeadOffice) || activeBranches[0];
  const subBranches = activeBranches.filter((b) => b.id !== headOffice?.id);

  const sameAs = Object.values(profile.socialProfiles).filter(
    (v): v is string => typeof v === "string" && v.trim().length > 0
  );
  if (headOffice?.googleBusinessProfileUrl) {
    sameAs.push(headOffice.googleBusinessProfileUrl);
  }

  const allPhones = Array.from(
    new Set([profile.primaryPhone, ...profile.additionalPhones].filter(Boolean))
  );

  const org: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": `${siteUrl}/#organization`,
    name: profile.legalName,
    alternateName: profile.alternateName,
    description: profile.description,
    url: siteUrl,
    logo: toAbsoluteAssetUrl(profile.logo, siteUrl),
    image: toAbsoluteAssetUrl(profile.logo, siteUrl),
    telephone: profile.primaryPhone,
    email: profile.email,
    areaServed: [
      { "@type": "City", name: "Kozhikode" },
      { "@type": "City", name: "Thamarassery" },
      { "@type": "State", name: "Kerala" },
      { "@type": "Country", name: "India" },
    ],
    contactPoint: allPhones.map((tel) => ({
      "@type": "ContactPoint",
      telephone: tel,
      contactType: "customer service",
      availableLanguage: ["English", "Malayalam", "Hindi"],
    })),
    ...(sameAs.length > 0 ? { sameAs: Array.from(new Set(sameAs)) } : {}),
  };

  if (headOffice) {
    org.address = {
      "@type": "PostalAddress",
      streetAddress: headOffice.addressLine,
      addressLocality: headOffice.locality,
      addressRegion: headOffice.region,
      ...(headOffice.postalCode ? { postalCode: headOffice.postalCode } : {}),
      addressCountry: headOffice.country || "IN",
    };
    if (
      typeof headOffice.latitude === "number" &&
      typeof headOffice.longitude === "number"
    ) {
      org.geo = {
        "@type": "GeoCoordinates",
        latitude: headOffice.latitude,
        longitude: headOffice.longitude,
      };
    }
    if (headOffice.openingHours) {
      org.openingHours = headOffice.openingHours;
    }
    if (headOffice.googleMapsUrl) {
      org.hasMap = headOffice.googleMapsUrl;
    }
  }

  if (subBranches.length > 0) {
    org.department = subBranches.map((b) =>
      buildBranchSchema(b, profile, siteUrl)
    );
  }

  return org;
}

export function buildWebSiteJsonLd(
  profile: BusinessProfileData,
  siteUrlOverride?: string
) {
  const siteUrl = normalizeSiteUrl(siteUrlOverride || profile.websiteUrl);
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    url: siteUrl,
    name: profile.legalName,
    alternateName: profile.alternateName,
    publisher: { "@id": `${siteUrl}/#organization` },
  };
}

export function buildFaqPageJsonLd(
  faqs: Array<{ question: string; answer: string }>
) {
  const clean = faqs.filter((f) => f.question.trim() && f.answer.trim());
  if (clean.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: clean.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };
}

export function buildTouristDestinationJsonLd(
  dest: DestinationGuide,
  siteUrl?: string
) {
  const url = buildCanonicalUrl(`/destinations/${dest.slug}`, siteUrl, dest.seo?.canonicalUrl);
  return {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name: dest.name,
    description: dest.introSummary || dest.tagline,
    url,
    image: toAbsoluteAssetUrl(dest.coverImage, siteUrl),
    touristType: dest.highlights.slice(0, 6),
    ...(dest.attractions && dest.attractions.length > 0
      ? {
          includesAttraction: dest.attractions.map((a) => ({
            "@type": "TouristAttraction",
            name: a.name,
            description: a.description,
          })),
        }
      : {}),
  };
}

export function buildTouristTripJsonLd(
  pkg: TourPackage,
  profile: BusinessProfileData,
  siteUrlOverride?: string
) {
  const siteUrl = normalizeSiteUrl(siteUrlOverride || profile.websiteUrl);
  const url = buildCanonicalUrl(`/packages/${pkg.slug}`, siteUrl, pkg.seo?.canonicalUrl);
  const trip: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: pkg.name,
    description: pkg.description,
    url,
    image: toAbsoluteAssetUrl(pkg.heroImage, siteUrl),
    touristType: pkg.category,
    provider: { "@id": `${siteUrl}/#organization` },
  };

  if (pkg.itinerary.length > 0) {
    trip.itinerary = {
      "@type": "ItemList",
      numberOfItems: pkg.itinerary.length,
      itemListElement: pkg.itinerary.map((step) => ({
        "@type": "ListItem",
        position: step.day,
        name: step.title,
        description: step.description,
      })),
    };
  }

  // Only include offers when an actual numeric price is configured on the package
  if (pkg.priceType !== "on_request" && typeof pkg.price === "number" && pkg.price > 0) {
    trip.offers = {
      "@type": "Offer",
      price: pkg.price,
      priceCurrency: pkg.currency || "INR",
      availability: "https://schema.org/InStock",
      url,
    };
  }

  return trip;
}

export function buildArticleJsonLd(
  guide: TravelGuide,
  profile: BusinessProfileData,
  siteUrlOverride?: string
) {
  const siteUrl = normalizeSiteUrl(siteUrlOverride || profile.websiteUrl);
  const url = buildCanonicalUrl(`/guides/${guide.slug}`, siteUrl, guide.seo?.canonicalUrl);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.seo?.title || guide.title,
    description: guide.seo?.description || guide.excerpt,
    url,
    image: toAbsoluteAssetUrl(guide.featuredImage, siteUrl),
    datePublished: guide.publishedAt || guide.createdAt,
    dateModified: guide.updatedAt,
    author: {
      "@type": "Organization",
      name: guide.author || profile.legalName,
      url: siteUrl,
    },
    publisher: { "@id": `${siteUrl}/#organization` },
  };
}
