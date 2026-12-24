export interface SeoOverrideFields {
  title?: string;
  description?: string;
  primaryKeyword?: string;
  secondaryKeywords?: string[];
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  noIndex?: boolean;
  noFollow?: boolean;
  updatedAt?: string;
}

export interface PageSeoEntry {
  pageKey: string;
  pageName: string;
  path: string;
  seo: SeoOverrideFields;
  updatedAt?: string;
}

export interface MediaMetaItem {
  url: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
  usedIn?: string[];
  updatedAt?: string;
}

export interface SeoSettingsData {
  siteUrl: string;
  siteName: string;
  defaultOgImage: string;
  googleSiteVerification?: string;
  gaMeasurementId?: string;
  pages: PageSeoEntry[];
  media: MediaMetaItem[];
  updatedAt: string;
}

export interface BranchLocation {
  id: string;
  name: string;
  isHeadOffice: boolean;
  addressLine: string;
  locality: string;
  region: string;
  postalCode: string;
  country: string;
  phones: string[];
  whatsapp?: string;
  email?: string;
  openingHours?: string;
  holidayHours?: string;
  latitude?: number;
  longitude?: number;
  googleMapsUrl?: string;
  googleBusinessProfileUrl?: string;
  active: boolean;
  updatedAt: string;
}

export interface BusinessProfileData {
  legalName: string;
  displayName: string;
  alternateName: string;
  description: string;
  logo: string;
  primaryPhone: string;
  additionalPhones: string[];
  whatsappNumber: string;
  whatsappDisplay: string;
  email: string;
  websiteUrl: string;
  servicesOffered: string[];
  socialProfiles: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
  };
  branches: BranchLocation[];
  updatedAt: string;
}

export type FaqPageTarget =
  | "home"
  | "contact"
  | "services"
  | "destinations"
  | "packages"
  | "guides";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  pageTarget: FaqPageTarget;
  targetSlug?: string;
  order: number;
  active: boolean;
  updatedAt: string;
}

export type PackageCategory =
  | "Family"
  | "Honeymoon"
  | "Group"
  | "Student"
  | "Corporate"
  | "Weekend"
  | "International"
  | "Domestic";

export type PackagePriceType = "fixed" | "starting_from" | "on_request";

export interface TourPackage {
  id: string;
  slug: string;
  name: string;
  destinationSlug: string;
  departureCity: string;
  category: PackageCategory;
  durationDays: number;
  durationNights: number;
  durationLabel: string;
  price?: number;
  currency?: string;
  priceType: PackagePriceType;
  description: string;
  highlights: string[];
  itinerary: Array<{
    day: number;
    title: string;
    description: string;
  }>;
  inclusions: string[];
  exclusions: string[];
  pickupAndDrop: string;
  accommodationSummary: string;
  heroImage: string;
  imageAlt: string;
  galleryImages: string[];
  faqs: Array<{ question: string; answer: string }>;
  relatedPackageSlugs: string[];
  seo: SeoOverrideFields;
  featured: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GuideBlock {
  id: string;
  type: "heading" | "paragraph" | "list" | "callout" | "image";
  text?: string;
  items?: string[];
  imageUrl?: string;
  imageAlt?: string;
  caption?: string;
}

export interface TravelGuide {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  featuredImage: string;
  imageAlt: string;
  blocks: GuideBlock[];
  relatedDestinationSlugs: string[];
  relatedPackageSlugs: string[];
  faqs: Array<{ question: string; answer: string }>;
  seo: SeoOverrideFields;
  published: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RedirectRule {
  id: string;
  sourcePath: string;
  destinationPath: string;
  permanent: boolean;
  active: boolean;
  note?: string;
  createdAt: string;
}
