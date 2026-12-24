import type { SeoOverrideFields } from "./seo";

export type DestinationCategory = "international" | "domestic";

export interface DestinationAttraction {
  name: string;
  description: string;
}

export interface DestinationSampleItinerary {
  title: string;
  duration: string;
  summary: string;
}

export interface DestinationGuide {
  id: string;
  slug: string;
  name: string;
  countryOrRegion: string;
  stateOrRegion?: string;
  duration?: string;
  tagline: string;
  category: DestinationCategory;
  categoryLabel: string;
  coverImage: string;
  imageAlt?: string;
  galleryImages?: string[];
  introSummary: string;
  overviewParagraphs: string[];
  whyVisitIntro?: string;
  highlights: string[];
  attractions?: DestinationAttraction[];
  sampleItineraries?: DestinationSampleItinerary[];
  pickupAndDeparture?: string;
  travelTips?: string[];
  bestTimeToVisit?: string;
  whyTravelWithUs: string;
  faqs?: Array<{ question: string; answer: string }>;
  relatedDestinationSlugs?: string[];
  relatedPackageSlugs?: string[];
  seo?: SeoOverrideFields;
  featured: boolean;
  published: boolean;
  createdAt?: string;
  updatedAt?: string;
}
