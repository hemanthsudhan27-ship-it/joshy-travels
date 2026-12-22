import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AboutHero from "@/components/about/AboutHero";
import OurStory from "@/components/about/OurStory";
import JourneyTimeline from "@/components/about/JourneyTimeline";
import CoreValues from "@/components/about/CoreValues";
import OurPromise from "@/components/about/OurPromise";
import AboutCTA from "@/components/about/AboutCTA";
import defaultAbout from "@/data/about.json";

export const metadata: Metadata = {
  title: "About Us | Joshy Tours & Travels LLP — Calicut",
  description:
    "At Joshy Tours & Travels LLP in Calicut, we turn travel dreams into unforgettable journeys — from leisurely family vacations and adventurous getaways to corporate tours and custom-planned holidays.",
};

export default function AboutPage() {
  const milestones = defaultAbout.journeyMilestones.map((m, idx) => ({
    id: `m-${idx + 1}`,
    year: m.year,
    title: m.title,
    description: m.description,
  }));

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-gold selection:text-black">
      {/* 1. Global Navigation */}
      <Navbar />

      {/* 2. Main Landmark */}
      <main className="flex-1">
        {/* SECTION 01 — CINEMATIC OPENING */}
        <AboutHero />

        {/* SECTION 02 — MAIN ABOUT STORY & TRAVEL SPECIALTIES */}
        <OurStory />

        {/* SECTION 03 — OUR JOURNEY (INTERACTIVE TIMELINE) */}
        <JourneyTimeline milestones={milestones} />

        {/* SECTION 04 — OUR CORE VALUES */}
        <CoreValues />

        {/* SECTION 05 — OUR PROMISE */}
        <OurPromise />

        {/* SECTION 06 — FINAL CTA */}
        <AboutCTA />
      </main>

      {/* SHARED FOOTER */}
      <Footer variant="editorial" />
    </div>
  );
}
