import type {
  BranchLocation,
  BusinessProfileData,
  FaqItem,
  FaqPageTarget,
  GuideBlock,
  MediaMetaItem,
  PackageCategory,
  PackagePriceType,
  PageSeoEntry,
  RedirectRule,
  SeoOverrideFields,
  SeoSettingsData,
  TourPackage,
  TravelGuide,
} from "@/types/seo";
import {
  isPlainObject,
  requireNonEmptyString,
  sanitizeHref,
  sanitizeId,
  sanitizeImageSrc,
  sanitizeSlug,
  sanitizeString,
  sanitizeStringArray,
  ValidationError,
} from "@/lib/validation";
import { normalizeSiteUrl } from "./config";
import { normalizeRoutePath } from "./canonical";

const GA_ID_REGEX = /^G-[A-Z0-9]{6,16}$/;
const GSC_VERIFICATION_REGEX = /^[A-Za-z0-9_-]{8,128}$/;

const FAQ_TARGETS: ReadonlySet<FaqPageTarget> = new Set([
  "home",
  "contact",
  "services",
  "destinations",
  "packages",
  "guides",
]);

const PACKAGE_CATEGORIES: ReadonlySet<PackageCategory> = new Set([
  "Family",
  "Honeymoon",
  "Group",
  "Student",
  "Corporate",
  "Weekend",
  "International",
  "Domestic",
]);

const PRICE_TYPES: ReadonlySet<PackagePriceType> = new Set([
  "fixed",
  "starting_from",
  "on_request",
]);

const BLOCK_TYPES: ReadonlySet<GuideBlock["type"]> = new Set([
  "heading",
  "paragraph",
  "list",
  "callout",
  "image",
]);

export function sanitizeOptionalHttpsUrl(value: unknown, maxLength = 500): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().slice(0, maxLength);
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    // Reject invalid URLs
  }
  return undefined;
}

export function validateSeoOverrides(
  input: unknown,
  existing?: SeoOverrideFields
): SeoOverrideFields {
  if (!isPlainObject(input)) {
    return existing ? { ...existing } : {};
  }

  let canonicalUrl: string | undefined;
  if (typeof input.canonicalUrl === "string" && input.canonicalUrl.trim()) {
    const trimmed = input.canonicalUrl.trim().slice(0, 500);
    if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
      canonicalUrl = normalizeRoutePath(trimmed);
    } else {
      canonicalUrl = sanitizeOptionalHttpsUrl(trimmed);
    }
  }

  const ogImageRaw = sanitizeImageSrc(input.ogImage, "");

  return {
    title: sanitizeString(input.title, 140) || undefined,
    description: sanitizeString(input.description, 320) || undefined,
    primaryKeyword: sanitizeString(input.primaryKeyword, 120) || undefined,
    secondaryKeywords: Array.isArray(input.secondaryKeywords)
      ? sanitizeStringArray(input.secondaryKeywords, 15, 80)
      : existing?.secondaryKeywords || [],
    canonicalUrl,
    ogTitle: sanitizeString(input.ogTitle, 140) || undefined,
    ogDescription: sanitizeString(input.ogDescription, 320) || undefined,
    ogImage: ogImageRaw || undefined,
    noIndex:
      typeof input.noIndex === "boolean"
        ? input.noIndex
        : Boolean(existing?.noIndex),
    noFollow:
      typeof input.noFollow === "boolean"
        ? input.noFollow
        : Boolean(existing?.noFollow),
    updatedAt: new Date().toISOString(),
  };
}

export function validateSeoSettings(
  body: unknown,
  current: SeoSettingsData
): SeoSettingsData {
  if (!isPlainObject(body)) {
    throw new ValidationError("Invalid SEO settings payload.");
  }

  const siteUrl = normalizeSiteUrl(
    typeof body.siteUrl === "string" ? body.siteUrl : current.siteUrl
  );
  const siteName = sanitizeString(
    body.siteName,
    120,
    current.siteName
  );
  const defaultOgImage = sanitizeImageSrc(
    body.defaultOgImage,
    current.defaultOgImage
  );

  let googleSiteVerification: string | undefined;
  if (typeof body.googleSiteVerification === "string") {
    const rawGsc = body.googleSiteVerification.trim();
    if (rawGsc) {
      if (!GSC_VERIFICATION_REGEX.test(rawGsc)) {
        throw new ValidationError(
          "Google Search Console token must be 8-128 alphanumeric, hyphen, or underscore characters."
        );
      }
      googleSiteVerification = rawGsc;
    }
  } else {
    googleSiteVerification = current.googleSiteVerification;
  }

  let gaMeasurementId: string | undefined;
  if (typeof body.gaMeasurementId === "string") {
    const rawGa = body.gaMeasurementId.trim().toUpperCase();
    if (rawGa) {
      if (!GA_ID_REGEX.test(rawGa)) {
        throw new ValidationError(
          "Google Analytics Measurement ID must match G-XXXXXXXXXX."
        );
      }
      gaMeasurementId = rawGa;
    }
  } else {
    gaMeasurementId = current.gaMeasurementId;
  }

  const now = new Date().toISOString();

  const pages: PageSeoEntry[] = Array.isArray(body.pages)
    ? body.pages.slice(0, 60).map((entry) => {
        if (!isPlainObject(entry)) {
          throw new ValidationError("Invalid page SEO entry.");
        }
        const pageKey = sanitizeSlug(entry.pageKey, sanitizeString(entry.path, 80, "page"));
        const pageName = requireNonEmptyString(entry.pageName, "Page Name", 100);
        const path = normalizeRoutePath(requireNonEmptyString(entry.path, "Page Path", 200));
        return {
          pageKey,
          pageName,
          path,
          seo: validateSeoOverrides(entry.seo),
          updatedAt: now,
        };
      })
    : current.pages;

  const media: MediaMetaItem[] = Array.isArray(body.media)
    ? body.media.slice(0, 400).reduce<MediaMetaItem[]>((acc, item) => {
        if (!isPlainObject(item)) return acc;
        const url = sanitizeImageSrc(item.url, "");
        if (!url) return acc;
        const width =
          typeof item.width === "number" && Number.isFinite(item.width) && item.width > 0
            ? Math.min(10000, Math.round(item.width))
            : undefined;
        const height =
          typeof item.height === "number" && Number.isFinite(item.height) && item.height > 0
            ? Math.min(10000, Math.round(item.height))
            : undefined;
        acc.push({
          url,
          alt: sanitizeString(item.alt, 220),
          caption: sanitizeString(item.caption, 300) || undefined,
          width,
          height,
          usedIn: sanitizeStringArray(item.usedIn, 20, 120),
          updatedAt: now,
        });
        return acc;
      }, [])
    : current.media;

  return {
    siteUrl,
    siteName,
    defaultOgImage,
    googleSiteVerification,
    gaMeasurementId,
    pages,
    media,
    updatedAt: now,
  };
}

export function validateBranchLocation(
  input: unknown,
  existing?: BranchLocation
): BranchLocation {
  if (!isPlainObject(input)) {
    throw new ValidationError("Invalid branch payload.");
  }

  const now = new Date().toISOString();
  const latitude =
    typeof input.latitude === "number" &&
    Number.isFinite(input.latitude) &&
    input.latitude >= -90 &&
    input.latitude <= 90
      ? input.latitude
      : undefined;
  const longitude =
    typeof input.longitude === "number" &&
    Number.isFinite(input.longitude) &&
    input.longitude >= -180 &&
    input.longitude <= 180
      ? input.longitude
      : undefined;

  return {
    id: existing ? existing.id : sanitizeId(input.id, "branch"),
    name: requireNonEmptyString(input.name, "Branch Name", 120),
    isHeadOffice:
      typeof input.isHeadOffice === "boolean"
        ? input.isHeadOffice
        : Boolean(existing?.isHeadOffice),
    addressLine: requireNonEmptyString(input.addressLine, "Street Address", 300),
    locality: requireNonEmptyString(input.locality, "City / Locality", 120),
    region: sanitizeString(input.region, 120, existing?.region || "Kerala"),
    postalCode: sanitizeString(input.postalCode, 20, existing?.postalCode || ""),
    country: sanitizeString(input.country, 80, existing?.country || "India"),
    phones: sanitizeStringArray(input.phones, 8, 30),
    whatsapp: sanitizeString(input.whatsapp, 30) || undefined,
    email: sanitizeString(input.email, 160) || undefined,
    openingHours: sanitizeString(input.openingHours, 120) || undefined,
    holidayHours: sanitizeString(input.holidayHours, 120) || undefined,
    latitude,
    longitude,
    googleMapsUrl: sanitizeOptionalHttpsUrl(input.googleMapsUrl),
    googleBusinessProfileUrl: sanitizeOptionalHttpsUrl(input.googleBusinessProfileUrl),
    active:
      typeof input.active === "boolean"
        ? input.active
        : existing?.active !== false,
    updatedAt: now,
  };
}

export function validateBusinessProfile(
  body: unknown,
  current: BusinessProfileData
): BusinessProfileData {
  if (!isPlainObject(body)) {
    throw new ValidationError("Invalid business profile payload.");
  }

  const now = new Date().toISOString();
  const socialRaw = isPlainObject(body.socialProfiles) ? body.socialProfiles : {};

  const branches: BranchLocation[] = Array.isArray(body.branches)
    ? body.branches.slice(0, 20).map((b, idx) => {
        const prev = isPlainObject(b)
          ? current.branches.find((item) => item.id === b.id) || current.branches[idx]
          : undefined;
        return validateBranchLocation(b, prev);
      })
    : current.branches;

  return {
    legalName: requireNonEmptyString(body.legalName, "Legal Business Name", 160),
    displayName: requireNonEmptyString(body.displayName, "Display Name", 160),
    alternateName: sanitizeString(body.alternateName, 120, current.alternateName),
    description: sanitizeString(body.description, 1500, current.description),
    logo: sanitizeImageSrc(body.logo, current.logo),
    primaryPhone: requireNonEmptyString(body.primaryPhone, "Primary Phone", 30),
    additionalPhones: sanitizeStringArray(body.additionalPhones, 10, 30),
    whatsappNumber: requireNonEmptyString(body.whatsappNumber, "WhatsApp Digits", 20).replace(
      /[^\d]/g,
      ""
    ),
    whatsappDisplay: requireNonEmptyString(body.whatsappDisplay, "WhatsApp Display", 30),
    email: sanitizeString(body.email, 180, current.email),
    websiteUrl: normalizeSiteUrl(
      typeof body.websiteUrl === "string" ? body.websiteUrl : current.websiteUrl
    ),
    servicesOffered: sanitizeStringArray(body.servicesOffered, 25, 160),
    socialProfiles: {
      facebook: sanitizeOptionalHttpsUrl(socialRaw.facebook),
      instagram: sanitizeOptionalHttpsUrl(socialRaw.instagram),
      youtube: sanitizeOptionalHttpsUrl(socialRaw.youtube),
      linkedin: sanitizeOptionalHttpsUrl(socialRaw.linkedin),
    },
    branches,
    updatedAt: now,
  };
}

export function validateFaqInput(body: unknown, existing?: FaqItem): FaqItem {
  if (!isPlainObject(body)) {
    throw new ValidationError("Invalid FAQ payload.");
  }
  const targetRaw = body.pageTarget ?? existing?.pageTarget ?? "contact";
  const pageTarget: FaqPageTarget =
    typeof targetRaw === "string" && FAQ_TARGETS.has(targetRaw as FaqPageTarget)
      ? (targetRaw as FaqPageTarget)
      : "contact";

  const rawSlug = sanitizeString(body.targetSlug, 100);
  const targetSlug = rawSlug ? sanitizeSlug(rawSlug) : undefined;
  const order =
    typeof body.order === "number" && Number.isFinite(body.order)
      ? Math.max(0, Math.min(999, Math.round(body.order)))
      : existing?.order ?? 0;

  return {
    id: existing ? existing.id : sanitizeId(body.id, "faq"),
    question: requireNonEmptyString(body.question, "FAQ Question", 300),
    answer: requireNonEmptyString(body.answer, "FAQ Answer", 2500),
    pageTarget,
    targetSlug,
    order,
    active:
      typeof body.active === "boolean"
        ? body.active
        : existing?.active !== false,
    updatedAt: new Date().toISOString(),
  };
}

export function validateTourPackageInput(
  body: unknown,
  existing?: TourPackage
): TourPackage {
  if (!isPlainObject(body)) {
    throw new ValidationError("Invalid tour package payload.");
  }

  const now = new Date().toISOString();
  const name = existing
    ? sanitizeString(body.name, 160, existing.name)
    : requireNonEmptyString(body.name, "Package Name", 160);
  const slug =
    existing && !body.slug
      ? existing.slug
      : sanitizeSlug(body.slug, name);

  const destinationSlug = body.destinationSlug
    ? sanitizeSlug(body.destinationSlug)
    : existing?.destinationSlug || "kerala";

  const rawCat = body.category ?? existing?.category ?? "Family";
  const category: PackageCategory =
    typeof rawCat === "string" && PACKAGE_CATEGORIES.has(rawCat as PackageCategory)
      ? (rawCat as PackageCategory)
      : "Family";

  const rawPriceType = body.priceType ?? existing?.priceType ?? "on_request";
  const priceType: PackagePriceType =
    typeof rawPriceType === "string" && PRICE_TYPES.has(rawPriceType as PackagePriceType)
      ? (rawPriceType as PackagePriceType)
      : "on_request";

  const durationDays =
    typeof body.durationDays === "number" && Number.isFinite(body.durationDays)
      ? Math.max(1, Math.min(60, Math.round(body.durationDays)))
      : existing?.durationDays ?? 4;
  const durationNights =
    typeof body.durationNights === "number" && Number.isFinite(body.durationNights)
      ? Math.max(0, Math.min(59, Math.round(body.durationNights)))
      : existing?.durationNights ?? Math.max(0, durationDays - 1);

  const parsedPrice =
    priceType !== "on_request" &&
    typeof body.price === "number" &&
    Number.isFinite(body.price) &&
    body.price > 0
      ? Math.round(body.price)
      : undefined;

  const itinerary = Array.isArray(body.itinerary)
    ? body.itinerary.slice(0, 30).reduce<TourPackage["itinerary"]>((acc, item, idx) => {
        if (!isPlainObject(item)) return acc;
        const title = sanitizeString(item.title, 180);
        const description = sanitizeString(item.description, 2000);
        if (!title && !description) return acc;
        acc.push({
          day:
            typeof item.day === "number" && Number.isFinite(item.day)
              ? Math.max(1, Math.round(item.day))
              : idx + 1,
          title: title || `Day ${idx + 1}`,
          description,
        });
        return acc;
      }, [])
    : existing?.itinerary || [];

  const faqs = Array.isArray(body.faqs)
    ? body.faqs.slice(0, 20).reduce<TourPackage["faqs"]>((acc, f) => {
        if (!isPlainObject(f)) return acc;
        const question = sanitizeString(f.question, 300);
        const answer = sanitizeString(f.answer, 2000);
        if (question && answer) acc.push({ question, answer });
        return acc;
      }, [])
    : existing?.faqs || [];

  const heroImage = sanitizeImageSrc(
    body.heroImage,
    existing?.heroImage || "/images/destinations/malaysia.jpg"
  );

  const galleryImages = Array.isArray(body.galleryImages)
    ? body.galleryImages
        .map((img) => sanitizeImageSrc(img, ""))
        .filter(Boolean)
        .slice(0, 15)
    : existing?.galleryImages || [];

  return {
    id: existing ? existing.id : sanitizeId(body.id, "pkg"),
    slug,
    name,
    destinationSlug,
    departureCity: sanitizeString(
      body.departureCity,
      120,
      existing?.departureCity || "Kozhikode (Calicut)"
    ),
    category,
    durationDays,
    durationNights,
    durationLabel:
      sanitizeString(body.durationLabel, 80) ||
      `${durationNights} Nights / ${durationDays} Days`,
    price: parsedPrice,
    currency: parsedPrice ? sanitizeString(body.currency, 10, "INR") : undefined,
    priceType,
    description: requireNonEmptyString(body.description, "Package Description", 4000),
    highlights: sanitizeStringArray(body.highlights, 25, 300),
    itinerary,
    inclusions: sanitizeStringArray(body.inclusions, 25, 300),
    exclusions: sanitizeStringArray(body.exclusions, 25, 300),
    pickupAndDrop: sanitizeString(
      body.pickupAndDrop,
      500,
      existing?.pickupAndDrop || ""
    ),
    accommodationSummary: sanitizeString(
      body.accommodationSummary,
      500,
      existing?.accommodationSummary || ""
    ),
    heroImage,
    imageAlt: sanitizeString(body.imageAlt, 200, `${name} tour package`),
    galleryImages,
    faqs,
    relatedPackageSlugs: sanitizeStringArray(body.relatedPackageSlugs, 10, 100),
    seo: validateSeoOverrides(body.seo, existing?.seo),
    featured:
      typeof body.featured === "boolean"
        ? body.featured
        : Boolean(existing?.featured),
    published:
      typeof body.published === "boolean"
        ? body.published
        : existing?.published !== false,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
}

export function validateTravelGuideInput(
  body: unknown,
  existing?: TravelGuide
): TravelGuide {
  if (!isPlainObject(body)) {
    throw new ValidationError("Invalid travel guide payload.");
  }

  const now = new Date().toISOString();
  const title = existing
    ? sanitizeString(body.title, 180, existing.title)
    : requireNonEmptyString(body.title, "Guide Title", 180);
  const slug =
    existing && !body.slug
      ? existing.slug
      : sanitizeSlug(body.slug, title);

  const blocks: GuideBlock[] = Array.isArray(body.blocks)
    ? body.blocks.slice(0, 60).reduce<GuideBlock[]>((acc, item, idx) => {
        if (!isPlainObject(item)) return acc;
        const typeRaw = item.type;
        if (typeof typeRaw !== "string" || !BLOCK_TYPES.has(typeRaw as GuideBlock["type"])) {
          return acc;
        }
        const type = typeRaw as GuideBlock["type"];
        if (type === "image") {
          const imageUrl = sanitizeImageSrc(item.imageUrl, "");
          if (!imageUrl) return acc;
          acc.push({
            id: sanitizeId(item.id, `blk-${idx + 1}`),
            type,
            imageUrl,
            imageAlt: sanitizeString(item.imageAlt, 200),
            caption: sanitizeString(item.caption, 240) || undefined,
          });
          return acc;
        }
        if (type === "list") {
          const items = sanitizeStringArray(item.items, 30, 500);
          if (items.length === 0) return acc;
          acc.push({
            id: sanitizeId(item.id, `blk-${idx + 1}`),
            type,
            items,
          });
          return acc;
        }
        const text = sanitizeString(item.text, 5000);
        if (!text) return acc;
        acc.push({
          id: sanitizeId(item.id, `blk-${idx + 1}`),
          type,
          text,
        });
        return acc;
      }, [])
    : existing?.blocks || [];

  const faqs = Array.isArray(body.faqs)
    ? body.faqs.slice(0, 20).reduce<TravelGuide["faqs"]>((acc, f) => {
        if (!isPlainObject(f)) return acc;
        const question = sanitizeString(f.question, 300);
        const answer = sanitizeString(f.answer, 2000);
        if (question && answer) acc.push({ question, answer });
        return acc;
      }, [])
    : existing?.faqs || [];

  const published =
    typeof body.published === "boolean"
      ? body.published
      : Boolean(existing?.published);

  return {
    id: existing ? existing.id : sanitizeId(body.id, "guide"),
    slug,
    title,
    excerpt: sanitizeString(body.excerpt, 500, existing?.excerpt || ""),
    category: sanitizeString(body.category, 80, existing?.category || "Kerala Travel"),
    author: sanitizeString(body.author, 100, existing?.author || "Joshy Tours & Travels Editorial Team"),
    featuredImage: sanitizeImageSrc(
      body.featuredImage,
      existing?.featuredImage || "/images/hero/hero-hd.jpg"
    ),
    imageAlt: sanitizeString(body.imageAlt, 200, title),
    blocks,
    relatedDestinationSlugs: sanitizeStringArray(body.relatedDestinationSlugs, 10, 100),
    relatedPackageSlugs: sanitizeStringArray(body.relatedPackageSlugs, 10, 100),
    faqs,
    seo: validateSeoOverrides(body.seo, existing?.seo),
    published,
    publishedAt: published ? existing?.publishedAt || now : existing?.publishedAt,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
}

export function validateRedirectInput(
  body: unknown,
  existingRules: RedirectRule[]
): RedirectRule {
  if (!isPlainObject(body)) {
    throw new ValidationError("Invalid redirect payload.");
  }

  const rawSource = requireNonEmptyString(body.sourcePath, "Source Path", 300);
  const rawDestination = requireNonEmptyString(body.destinationPath, "Destination Path", 300);

  if (!rawSource.startsWith("/") || rawSource.startsWith("//")) {
    throw new ValidationError("Source path must start with a single '/'.");
  }
  const sourcePath = normalizeRoutePath(rawSource);
  if (
    sourcePath === "/" ||
    sourcePath === "/seo" ||
    sourcePath.startsWith("/seo/") ||
    sourcePath.startsWith("/admin") ||
    sourcePath.startsWith("/api") ||
    sourcePath.startsWith("/_next")
  ) {
    throw new ValidationError("Redirect source cannot override /, /admin, /seo, /api, or /_next.");
  }

  const safeDest = sanitizeHref(rawDestination, "");
  if (!safeDest || !safeDest.startsWith("/")) {
    throw new ValidationError("Destination path must be a valid internal route starting with '/'.");
  }
  const destinationPath = normalizeRoutePath(safeDest);

  if (sourcePath === destinationPath) {
    throw new ValidationError("Source and destination paths cannot be identical.");
  }

  // Prevent direct circular loop (A -> B when B -> A exists)
  const createsCycle = existingRules.some(
    (r) =>
      r.active &&
      r.sourcePath === destinationPath &&
      r.destinationPath === sourcePath
  );
  if (createsCycle) {
    throw new ValidationError("Redirect rule would create a circular redirect loop.");
  }

  return {
    id: sanitizeId(body.id, "redir"),
    sourcePath,
    destinationPath,
    permanent: typeof body.permanent === "boolean" ? body.permanent : true,
    active: typeof body.active === "boolean" ? body.active : true,
    note: sanitizeString(body.note, 200) || undefined,
    createdAt: new Date().toISOString(),
  };
}
