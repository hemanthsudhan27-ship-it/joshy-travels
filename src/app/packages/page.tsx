import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PackagesCatalog from "@/components/packages/PackagesCatalog";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import {
  getPageSeoEntry,
  getPublishedPackagesList,
  getSeoSettings,
} from "@/lib/cms/store";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/breadcrumbs";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, pageSeo] = await Promise.all([
    getSeoSettings(),
    getPageSeoEntry("packages"),
  ]);

  return buildPageMetadata({
    routePath: "/packages",
    defaultTitle:
      "Kerala & International Tour Packages from Kozhikode (Calicut) | Joshy Travels",
    defaultDescription:
      "Explore customized Kerala tour packages, Wayanad and Munnar holidays, Alleppey houseboat retreats, family trips, and honeymoon packages arranged from Calicut & Thamarassery.",
    defaultImage: "/images/packages/bali-hd.jpg",
    overrides: pageSeo?.seo,
    settings,
  });
}

export default async function PackagesPage() {
  const [settings, packages] = await Promise.all([
    getSeoSettings(),
    getPublishedPackagesList(),
  ]);

  const breadcrumbSchema = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: "Tour Packages", path: "/packages" },
    ],
    settings.siteUrl
  );

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-gold selection:text-black">
      <JsonLd data={breadcrumbSchema} />
      <Navbar />

      <main className="flex-1">
        <section className="relative pt-36 pb-16 sm:pt-44 sm:pb-20 overflow-hidden bg-black text-white">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gold/5 blur-[140px] pointer-events-none rounded-full" />

          <div className="relative max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
            <Breadcrumbs
              className="mb-6"
              items={[
                { name: "Home", path: "/" },
                { name: "Tour Packages", path: "/packages" },
              ]}
            />

            <div className="flex items-center gap-3 mb-5">
              <span className="h-px w-8 bg-gold" />
              <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.25em] text-gold font-medium">
                <Compass className="w-3.5 h-3.5" />
                Curated Itineraries From Calicut
              </span>
            </div>

            <h1 className="font-heading text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.08] max-w-4xl">
              Tour{" "}
              <span className="text-gold font-serif italic font-normal">
                Packages.
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-white/75 max-w-2xl font-light leading-relaxed">
              Every Kerala and international itinerary is customized around your family, honeymoon, corporate group, or student departure from Kozhikode (Calicut) and Thamarassery.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/destinations/kerala"
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-gold/40 bg-gold/10 text-gold text-xs font-semibold hover:bg-gold hover:text-black transition-colors"
              >
                <span>Explore Kerala Destination Guide</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/destinations"
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-white/15 text-white/80 text-xs font-semibold hover:border-gold hover:text-gold transition-colors"
              >
                <span>All Domestic &amp; International Guides</span>
              </Link>
            </div>
          </div>
        </section>

        <PackagesCatalog packages={packages} />
      </main>

      <Footer variant="editorial" />
    </div>
  );
}
