import type { MetadataRoute } from "next";
import {
  getAllDestinations,
  getAllGuides,
  getAllPackages,
  getSeoSettings,
} from "@/lib/cms/store";
import { buildSitemapEntries } from "@/lib/seo/sitemap";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, destinations, packages, guides] = await Promise.all([
    getSeoSettings(),
    getAllDestinations(),
    getAllPackages(),
    getAllGuides(),
  ]);

  return buildSitemapEntries({
    settings,
    destinations,
    packages,
    guides,
  });
}
