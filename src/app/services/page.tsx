import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ServicesHero from "@/components/services/ServicesHero";
import InteractiveServices from "@/components/services/InteractiveServices";
import ServicesValues from "@/components/services/ServicesValues";
import ServicesCTA from "@/components/services/ServicesCTA";
import ContactFAQ from "@/components/contact/ContactFAQ";
import JsonLd from "@/components/seo/JsonLd";
import {
  getFaqsForPage,
  getPageSeoEntry,
  getSeoSettings,
} from "@/lib/cms/store";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/breadcrumbs";
import { buildFaqPageJsonLd } from "@/lib/seo/structured-data";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, pageSeo] = await Promise.all([
    getSeoSettings(),
    getPageSeoEntry("services"),
  ]);

  return buildPageMetadata({
    routePath: "/services",
    defaultTitle:
      "Travel Services, Vehicle Rentals & Flight Booking in Kozhikode | Joshy Travels",
    defaultDescription:
      "Complete travel services in Kozhikode (Calicut): customized tour packages, vehicle rentals, domestic & international flight booking, hotel stays, student, pilgrim & honeymoon tours.",
    defaultImage: "/images/services/flight-hd.jpg",
    overrides: pageSeo?.seo,
    settings,
  });
}

export default async function ServicesPage() {
  const [settings, serviceFaqs] = await Promise.all([
    getSeoSettings(),
    getFaqsForPage("services"),
  ]);

  const breadcrumbSchema = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: "Services", path: "/services" },
    ],
    settings.siteUrl
  );
  const faqSchema = buildFaqPageJsonLd(serviceFaqs);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-gold selection:text-black">
      <JsonLd data={faqSchema ? [breadcrumbSchema, faqSchema] : [breadcrumbSchema]} />

      <Navbar />

      <main className="flex-1">
        <ServicesHero />
        <InteractiveServices />
        <ServicesValues />
        {serviceFaqs.length > 0 && (
          <ContactFAQ
            faqs={serviceFaqs}
            eyebrow="Service Details"
            headingPrefix="Services"
            headingAccent="FAQ"
            subtitle="Common questions about vehicle rentals, flight ticketing, corporate tours, and custom packages from Kozhikode."
          />
        )}
        <ServicesCTA />
      </main>

      <Footer variant="editorial" />
    </div>
  );
}
