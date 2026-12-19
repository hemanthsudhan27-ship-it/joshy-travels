export type DestinationCategory = "international" | "domestic";

export interface DestinationGuide {
  id: string;
  slug: string;
  name: string;
  countryOrRegion: string;
  duration?: string;
  tagline: string;
  category: DestinationCategory;
  categoryLabel: string;
  coverImage: string;
  galleryImages?: string[];
  introSummary: string;
  overviewParagraphs: string[];
  whyVisitIntro?: string;
  highlights: string[];
  bestTimeToVisit?: string;
  whyTravelWithUs: string;
  featured: boolean;
  published: boolean;
}
