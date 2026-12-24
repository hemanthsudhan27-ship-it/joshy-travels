import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ContactHero from "@/components/contact/ContactHero";
import ContactInfo from "@/components/contact/ContactInfo";
import ContactForm from "@/components/contact/ContactForm";
import ContactFAQ from "@/components/contact/ContactFAQ";
import JsonLd from "@/components/seo/JsonLd";
import {
  getBusinessProfile,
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
    getPageSeoEntry("contact"),
  ]);

  return buildPageMetadata({
    routePath: "/contact",
    defaultTitle:
      "Contact Joshy Tours & Travels LLP | Kozhikode (Calicut) & Thamarassery",
    defaultDescription:
      "Visit our Head Office at Mass Tower, Ram Mohan Road, Kozhikode (Calicut – 04) or Branch at Chungam, Thamarassery. Call or WhatsApp +91 7592 010 022 for custom tours.",
    overrides: pageSeo?.seo,
    settings,
  });
}

export default async function ContactPage() {
  const [settings, profile, contactFaqs] = await Promise.all([
    getSeoSettings(),
    getBusinessProfile(),
    getFaqsForPage("contact"),
  ]);

  const breadcrumbSchema = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: "Contact Us", path: "/contact" },
    ],
    settings.siteUrl
  );
  const faqSchema = buildFaqPageJsonLd(contactFaqs);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-gold selection:text-black">
      <JsonLd data={faqSchema ? [breadcrumbSchema, faqSchema] : [breadcrumbSchema]} />

      <Navbar />

      <main className="flex-1">
        <ContactHero />

        <section className="py-12 sm:py-16 bg-black">
          <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
              <div className="lg:col-span-5">
                <ContactInfo profile={profile} />
              </div>

              <div className="lg:col-span-7">
                <ContactForm />
              </div>
            </div>
          </div>
        </section>

        <ContactFAQ faqs={contactFaqs} />
      </main>

      <Footer variant="editorial" />
    </div>
  );
}
