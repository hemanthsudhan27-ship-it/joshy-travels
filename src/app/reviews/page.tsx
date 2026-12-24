import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ReviewsHero from "@/components/reviews/ReviewsHero";
import ReviewsList from "@/components/reviews/ReviewsList";
import ReviewsTrustStrip from "@/components/reviews/ReviewsTrustStrip";
import ReviewsCTA from "@/components/reviews/ReviewsCTA";
import JsonLd from "@/components/seo/JsonLd";
import { getPageSeoEntry, getSeoSettings } from "@/lib/cms/store";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/breadcrumbs";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, pageSeo] = await Promise.all([
    getSeoSettings(),
    getPageSeoEntry("reviews"),
  ]);

  return buildPageMetadata({
    routePath: "/reviews",
    defaultTitle: "Client Reviews & Testimonials | Joshy Tours & Travels LLP",
    defaultDescription:
      "Read authentic reviews and feedback from families, honeymooners, and travellers who booked trips with Joshy Tours & Travels LLP.",
    overrides: pageSeo?.seo,
    settings,
  });
}

export default async function ReviewsPage() {
  const settings = await getSeoSettings();
  const breadcrumbSchema = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: "Reviews", path: "/reviews" },
    ],
    settings.siteUrl
  );

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-gold selection:text-black">
      <JsonLd data={breadcrumbSchema} />
      <Navbar />

      <main className="flex-1">
        <ReviewsHero />
        <ReviewsList />
        <ReviewsTrustStrip />
        <ReviewsCTA />
      </main>

      <Footer variant="editorial" />
    </div>
  );
}
