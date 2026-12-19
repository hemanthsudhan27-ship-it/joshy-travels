import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import DestinationsHero from "@/components/destinations/DestinationsHero";
import DestinationsCatalog from "@/components/destinations/DestinationsCatalog";
import CustomTripBanner from "@/components/destinations/CustomTripBanner";

export const metadata: Metadata = {
  title: "Destinations & Custom Travel Guides | Joshy Travels",
  description:
    "Explore editorial destination guides for Malaysia, Thailand, Bali, Nepal, Kashmir, Leh Ladakh, and Goa. Every journey is custom-tailored around your preferences.",
};

export default function DestinationsPage() {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-gold selection:text-black">
      <Navbar />

      <main className="flex-1">
        <DestinationsHero />

        <div id="catalog">
          <DestinationsCatalog />
        </div>

        <CustomTripBanner />
      </main>

      <Footer variant="editorial" />
    </div>
  );
}
