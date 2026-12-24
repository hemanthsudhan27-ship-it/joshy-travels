import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import DestinationsHero from "@/components/destinations/DestinationsHero";
import DestinationsCatalog from "@/components/destinations/DestinationsCatalog";
import CustomTripBanner from "@/components/destinations/CustomTripBanner";
import JsonLd from "@/components/seo/JsonLd";
import {
  getPageSeoEntry,
  getPublishedDestinationsList,
  getSeoSettings,
} from "@/lib/cms/store";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/breadcrumbs";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, pageSeo] = await Promise.all([
    getSeoSettings(),
    getPageSeoEntry("destinations"),
  ]);

  return buildPageMetadata({
    routePath: "/destinations",
    defaultTitle:
      "Domestic & International Tour Destinations from Calicut | Joshy Travels",
    defaultDescription:
      "Explore Kerala tour packages, Kashmir, Leh Ladakh, Goa, Malaysia, Thailand, Bali, and Nepal journeys tailored from Kozhikode (Calicut).",
    defaultImage: "/images/destinations/malaysia.jpg",
    overrides: pageSeo?.seo,
    settings,
  });
}

export default async function DestinationsPage() {
  const [settings, destinations] = await Promise.all([
    getSeoSettings(),
    getPublishedDestinationsList(),
  ]);

  const breadcrumbSchema = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: "Destinations", path: "/destinations" },
    ],
    settings.siteUrl
  );

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-gold selection:text-black">
      <JsonLd data={breadcrumbSchema} />
      <Navbar />

      <main className="flex-1">
        <DestinationsHero />

        <div id="catalog">
          <DestinationsCatalog initialDestinations={destinations} />
        </div>

        <CustomTripBanner />
      </main>

      <Footer variant="editorial" />
    </div>
  );
}
