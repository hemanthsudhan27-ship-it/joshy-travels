import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/home/Hero";
import ServiceShortcuts from "@/components/home/ServiceShortcuts";
import FeaturedDestinations from "@/components/home/FeaturedDestinations";
import ServicesSneakPeek from "@/components/home/ServicesSneakPeek";
import AboutSection from "@/components/home/AboutSection";
import GallerySneakPeek from "@/components/home/GallerySneakPeek";
import ContactFAQ from "@/components/contact/ContactFAQ";
import Footer from "@/components/layout/Footer";
import JsonLd from "@/components/seo/JsonLd";
import {
  getBusinessProfile,
  getFaqsForPage,
  getPageSeoEntry,
  getPublishedDestinationsList,
  getSeoSettings,
} from "@/lib/cms/store";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqPageJsonLd } from "@/lib/seo/structured-data";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, pageSeo] = await Promise.all([
    getSeoSettings(),
    getPageSeoEntry("home"),
  ]);

  return buildPageMetadata({
    routePath: "/",
    defaultTitle:
      "Joshy Tours & Travels LLP | Travel Agency in Kozhikode (Calicut) & Kerala Tour Packages",
    defaultDescription:
      "Trusted travel agency in Kozhikode (Calicut) and Thamarassery. Book custom Kerala tour packages, family holidays, honeymoon trips, group & student tours, vehicle rentals, and flights.",
    defaultImage: "/images/hero/hero-hd.jpg",
    overrides: pageSeo?.seo,
    settings,
  });
}

export default async function HomePage() {
  const [destinations, homeFaqs, profile] = await Promise.all([
    getPublishedDestinationsList(),
    getFaqsForPage("home"),
    getBusinessProfile(),
  ]);

  const featured = destinations.filter((d) => d.featured);
  const initialFeatured = (featured.length > 0 ? featured : destinations).slice(
    0,
    3
  );
  const faqSchema = buildFaqPageJsonLd(homeFaqs);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-gold selection:text-black">
      {faqSchema && <JsonLd data={faqSchema} />}

      {/* 1. Global Navigation */}
      <Navbar />

      {/* 2. Main Landmark */}
      <main className="flex-1">
        {/* 2.1 Hero Section with Ambient Glow */}
        <Hero />

        {/* 2.2 Quick Category Shortcuts Bar */}
        <ServiceShortcuts />

        {/* 2.3 Handpicked Featured Destinations */}
        <FeaturedDestinations initialDestinations={initialFeatured} />

        {/* 2.4 Concierge Capabilities & Services Sneak Peek */}
        <ServicesSneakPeek />

        {/* 2.5 About Joshy Travels Editorial Narrative */}
        <AboutSection />

        {/* 2.6 Visual Archive & Gallery Moments Sneak Peek */}
        <GallerySneakPeek />

        {/* 2.7 Local Kozhikode, Calicut & Kerala Tour Discovery Band */}
        <section className="relative z-10 bg-black py-16 sm:py-24 border-t border-white/10">
          <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-gold font-semibold">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Kozhikode (Calicut) &amp; Thamarassery</span>
                </div>
                <h2 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight leading-tight">
                  Your Local Travel Partner for{" "}
                  <span className="text-gold font-editorial italic font-normal">
                    Kerala &amp; Beyond.
                  </span>
                </h2>
                <p className="font-body text-sm sm:text-base text-white/75 leading-relaxed max-w-2xl">
                  From our Head Office on Ram Mohan Road in Calicut (Kozhikode) and our Chungam Branch in Thamarassery, {profile.legalName} designs custom Kerala family tour packages, Munnar and Wayanad escapes, Alleppey houseboat holidays, student excursions, corporate tours, vehicle rentals, and international travel departures.
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-wrap gap-3 lg:justify-end">
                <Link
                  href="/destinations/kerala"
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-gold text-black font-semibold text-sm hover:bg-white transition-colors"
                >
                  <span>Explore Kerala Tour Packages</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/packages"
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/20 text-white font-medium text-sm hover:border-gold hover:text-gold transition-colors"
                >
                  <span>Browse All Packages</span>
                </Link>
                <Link
                  href="/contact"
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/15 text-white/85 font-medium text-sm hover:border-gold hover:text-gold transition-colors"
                >
                  <span>Visit Calicut &amp; Thamarassery Offices</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {homeFaqs.length > 0 && (
          <ContactFAQ
            faqs={homeFaqs}
            eyebrow="Kozhikode & Kerala Planning"
            headingPrefix="Travel Planning"
            headingAccent="Answers"
            subtitle="Helpful answers on Kerala tour packages, departures from Calicut and Thamarassery, and custom holiday planning."
          />
        )}
      </main>

      {/* 3. Global Luxury Footer */}
      <Footer />
    </div>
  );
}
