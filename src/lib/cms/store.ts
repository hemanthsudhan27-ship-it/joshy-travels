import { cacheLife, cacheTag } from "next/cache";
import { readJsonData } from "@/lib/github";
import defaultSeoSettings from "@/data/seo-settings.json";
import defaultBusinessProfile from "@/data/business-profile.json";
import defaultDestinations from "@/data/destinations.json";
import defaultPackages from "@/data/packages.json";
import defaultGuides from "@/data/guides.json";
import defaultFaqs from "@/data/faqs.json";
import defaultRedirects from "@/data/redirects.json";
import defaultHome from "@/data/home.json";
import defaultAbout from "@/data/about.json";
import defaultServices from "@/data/services.json";
import defaultReviews from "@/data/reviews.json";
import defaultGallery from "@/data/gallery.json";
import type {
  BusinessProfileData,
  FaqItem,
  FaqPageTarget,
  PageSeoEntry,
  RedirectRule,
  SeoSettingsData,
  TourPackage,
  TravelGuide,
} from "@/types/seo";
import type { DestinationGuide } from "@/types/destination";

export const CMS_TAGS = {
  seo: "cms-seo",
  business: "cms-business",
  destinations: "cms-destinations",
  packages: "cms-packages",
  guides: "cms-guides",
  faqs: "cms-faqs",
  redirects: "cms-redirects",
  home: "cms-home",
  about: "cms-about",
  services: "cms-services",
  reviews: "cms-reviews",
  gallery: "cms-gallery",
} as const;

export async function getSeoSettings(): Promise<SeoSettingsData> {
  "use cache";
  cacheTag(CMS_TAGS.seo);
  cacheLife("hours");
  return readJsonData<SeoSettingsData>(
    "src/data/seo-settings.json",
    defaultSeoSettings as SeoSettingsData,
    { tags: [CMS_TAGS.seo] }
  );
}

export async function getPageSeoEntry(
  pageKey: string
): Promise<PageSeoEntry | undefined> {
  const settings = await getSeoSettings();
  return settings.pages.find(
    (p) => p.pageKey === pageKey || p.path === pageKey
  );
}

export async function getBusinessProfile(): Promise<BusinessProfileData> {
  "use cache";
  cacheTag(CMS_TAGS.business);
  cacheLife("hours");
  return readJsonData<BusinessProfileData>(
    "src/data/business-profile.json",
    defaultBusinessProfile as BusinessProfileData,
    { tags: [CMS_TAGS.business] }
  );
}

export async function getAllDestinations(): Promise<DestinationGuide[]> {
  "use cache";
  cacheTag(CMS_TAGS.destinations);
  cacheLife("hours");
  return readJsonData<DestinationGuide[]>(
    "src/data/destinations.json",
    defaultDestinations as DestinationGuide[],
    { tags: [CMS_TAGS.destinations] }
  );
}

export async function getPublishedDestinationsList(): Promise<DestinationGuide[]> {
  const all = await getAllDestinations();
  return all.filter((d) => d.published !== false);
}

export async function getAllPackages(): Promise<TourPackage[]> {
  "use cache";
  cacheTag(CMS_TAGS.packages);
  cacheLife("hours");
  return readJsonData<TourPackage[]>(
    "src/data/packages.json",
    defaultPackages as TourPackage[],
    { tags: [CMS_TAGS.packages] }
  );
}

export async function getPublishedPackagesList(): Promise<TourPackage[]> {
  const all = await getAllPackages();
  return all.filter((p) => p.published);
}

export async function getAllGuides(): Promise<TravelGuide[]> {
  "use cache";
  cacheTag(CMS_TAGS.guides);
  cacheLife("hours");
  return readJsonData<TravelGuide[]>(
    "src/data/guides.json",
    defaultGuides as TravelGuide[],
    { tags: [CMS_TAGS.guides] }
  );
}

export async function getPublishedGuidesList(): Promise<TravelGuide[]> {
  const all = await getAllGuides();
  return all.filter((g) => g.published);
}

export async function getAllFaqs(): Promise<FaqItem[]> {
  "use cache";
  cacheTag(CMS_TAGS.faqs);
  cacheLife("hours");
  return readJsonData<FaqItem[]>(
    "src/data/faqs.json",
    defaultFaqs as FaqItem[],
    { tags: [CMS_TAGS.faqs] }
  );
}

export async function getFaqsForPage(
  pageTarget: FaqPageTarget,
  targetSlug?: string
): Promise<FaqItem[]> {
  const all = await getAllFaqs();
  return all
    .filter((f) => {
      if (!f.active || f.pageTarget !== pageTarget) return false;
      if (targetSlug) {
        return !f.targetSlug || f.targetSlug === targetSlug;
      }
      return !f.targetSlug;
    })
    .sort((a, b) => a.order - b.order);
}

export async function getAllRedirects(): Promise<RedirectRule[]> {
  "use cache";
  cacheTag(CMS_TAGS.redirects);
  cacheLife("hours");
  return readJsonData<RedirectRule[]>(
    "src/data/redirects.json",
    defaultRedirects as RedirectRule[],
    { tags: [CMS_TAGS.redirects] }
  );
}

export async function getHomeContent() {
  "use cache";
  cacheTag(CMS_TAGS.home);
  cacheLife("hours");
  return readJsonData("src/data/home.json", defaultHome, {
    tags: [CMS_TAGS.home],
  });
}

export async function getAboutContent() {
  "use cache";
  cacheTag(CMS_TAGS.about);
  cacheLife("hours");
  return readJsonData("src/data/about.json", defaultAbout, {
    tags: [CMS_TAGS.about],
  });
}

export async function getServicesContent() {
  "use cache";
  cacheTag(CMS_TAGS.services);
  cacheLife("hours");
  return readJsonData("src/data/services.json", defaultServices, {
    tags: [CMS_TAGS.services],
  });
}

export async function getReviewsContent() {
  "use cache";
  cacheTag(CMS_TAGS.reviews);
  cacheLife("hours");
  return readJsonData("src/data/reviews.json", defaultReviews, {
    tags: [CMS_TAGS.reviews],
  });
}

export async function getGalleryContent() {
  "use cache";
  cacheTag(CMS_TAGS.gallery);
  cacheLife("hours");
  return readJsonData("src/data/gallery.json", defaultGallery, {
    tags: [CMS_TAGS.gallery],
  });
}
