import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import GalleryHero from "@/components/gallery/GalleryHero";
import GalleryGrid from "@/components/gallery/GalleryGrid";
import GalleryCTA from "@/components/gallery/GalleryCTA";
import JsonLd from "@/components/seo/JsonLd";
import { getPageSeoEntry, getSeoSettings } from "@/lib/cms/store";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/breadcrumbs";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, pageSeo] = await Promise.all([
    getSeoSettings(),
    getPageSeoEntry("gallery"),
  ]);

  return buildPageMetadata({
    routePath: "/gallery",
    defaultTitle: "Visual Archive & Travel Gallery | Joshy Tours & Travels LLP",
    defaultDescription:
      "Explore curated travel photography and visual highlights across domestic and international holidays organized by Joshy Tours & Travels LLP.",
    defaultImage: "/images/packages/switzerland-hd.jpg",
    overrides: pageSeo?.seo,
    settings,
  });
}

export default async function GalleryPage() {
  const settings = await getSeoSettings();
  const breadcrumbSchema = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: "Gallery", path: "/gallery" },
    ],
    settings.siteUrl
  );

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-gold selection:text-black">
      <JsonLd data={breadcrumbSchema} />
      <Navbar />

      <main className="flex-1">
        <GalleryHero />
        <GalleryGrid />
        <GalleryCTA />
      </main>

      <Footer variant="editorial" />
    </div>
  );
}
