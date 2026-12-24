import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AboutHero from "@/components/about/AboutHero";
import OurStory from "@/components/about/OurStory";
import JourneyTimeline from "@/components/about/JourneyTimeline";
import CoreValues from "@/components/about/CoreValues";
import OurPromise from "@/components/about/OurPromise";
import AboutCTA from "@/components/about/AboutCTA";
import JsonLd from "@/components/seo/JsonLd";
import {
  getAboutContent,
  getPageSeoEntry,
  getSeoSettings,
} from "@/lib/cms/store";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/breadcrumbs";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, pageSeo] = await Promise.all([
    getSeoSettings(),
    getPageSeoEntry("about"),
  ]);

  return buildPageMetadata({
    routePath: "/about",
    defaultTitle:
      "About Us | Joshy Tours & Travels LLP — Best Travel Agency in Calicut (Kozhikode)",
    defaultDescription:
      "Based in Calicut with a branch in Thamarassery, Joshy Tours & Travels LLP specializes in family vacations, corporate tours, retreats, and custom domestic & international holidays.",
    defaultImage: "/images/about/about-hero-hd.jpg",
    overrides: pageSeo?.seo,
    settings,
  });
}

export default async function AboutPage() {
  const [settings, aboutContent] = await Promise.all([
    getSeoSettings(),
    getAboutContent(),
  ]);

  const milestones = aboutContent.journeyMilestones.map((m, idx) => ({
    id: `m-${idx + 1}`,
    year: m.year,
    title: m.title,
    description: m.description,
  }));

  const breadcrumbSchema = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: "About Us", path: "/about" },
    ],
    settings.siteUrl
  );

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-gold selection:text-black">
      <JsonLd data={breadcrumbSchema} />
      <Navbar />

      <main className="flex-1">
        <AboutHero />
        <OurStory />
        <JourneyTimeline milestones={milestones} />
        <CoreValues />
        <OurPromise />
        <AboutCTA />
      </main>

      <Footer variant="editorial" />
    </div>
  );
}
