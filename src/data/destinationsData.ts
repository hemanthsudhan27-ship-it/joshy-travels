import destinationsJson from "./destinations.json";
import type { DestinationGuide } from "@/types/destination";

export type { DestinationGuide, DestinationCategory } from "@/types/destination";

export const DEFAULT_WHY_TRAVEL_WITH_US =
  "At Joshy Travels, we craft custom-tailored trips around your preferred travel dates, group size, accommodation style, and pace — coordinating flights, verified hotels & resorts, private vehicle rentals, and personal WhatsApp concierge support from departure to return.";

export const destinationsData: DestinationGuide[] =
  destinationsJson as DestinationGuide[];

export function getPublishedDestinations(
  list: DestinationGuide[] = destinationsData
): DestinationGuide[] {
  return list.filter((d) => d.published !== false);
}

export function getFeaturedDestinations(
  list: DestinationGuide[] = destinationsData
): DestinationGuide[] {
  const published = getPublishedDestinations(list);
  const featured = published.filter((d) => d.featured);
  return featured.length > 0 ? featured : published.slice(0, 3);
}

export function getDestinationBySlug(
  slug: string,
  list: DestinationGuide[] = destinationsData
): DestinationGuide | undefined {
  return list.find((d) => d.slug === slug);
}

export function getAllDestinationSlugs(
  list: DestinationGuide[] = destinationsData
): string[] {
  return list.map((d) => d.slug);
}
