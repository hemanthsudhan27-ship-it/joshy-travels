import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import DestinationHero from "@/components/destination-detail/DestinationHero";
import DestinationArticle from "@/components/destination-detail/DestinationArticle";
import DestinationEnquirySidebar from "@/components/destination-detail/DestinationEnquirySidebar";
import DestinationEnquiryForm from "@/components/destination-detail/DestinationEnquiryForm";
import SimilarDestinations from "@/components/destination-detail/SimilarDestinations";
import {
  destinationsData,
  getDestinationBySlug,
  getAllDestinationSlugs,
} from "@/data/destinationsData";
import { readJsonData } from "@/lib/github";
import type { DestinationGuide } from "@/types/destination";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const slugs = getAllDestinationSlugs();
  return slugs.map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  let dest = getDestinationBySlug(slug, destinationsData);
  if (!dest) {
    const all = await readJsonData<DestinationGuide[]>(
      "src/data/destinations.json",
      destinationsData
    );
    dest = getDestinationBySlug(slug, all);
  }

  if (!dest || dest.published === false) {
    return {
      title: "Destination Not Found | Joshy Travels",
    };
  }

  return {
    title: `${dest.name} Travel Guide & Custom Trips | Joshy Travels`,
    description: dest.introSummary || dest.tagline,
    openGraph: {
      title: `${dest.name} | Joshy Travels Destination Guide`,
      description: dest.introSummary || dest.tagline,
      images: [{ url: dest.coverImage }],
    },
  };
}

async function DestinationContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = await paramsPromise;
  let destination = getDestinationBySlug(slug, destinationsData);
  if (!destination) {
    const all = await readJsonData<DestinationGuide[]>(
      "src/data/destinations.json",
      destinationsData
    );
    destination = getDestinationBySlug(slug, all);
  }

  if (!destination || destination.published === false) {
    notFound();
  }

  return (
    <>
      <DestinationHero destination={destination} />

      <section className="py-12 sm:py-16 bg-black">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-8 space-y-12">
              <DestinationArticle destination={destination} />
              <DestinationEnquiryForm destination={destination} />
            </div>

            <div className="lg:col-span-4">
              <DestinationEnquirySidebar destination={destination} />
            </div>
          </div>
        </div>
      </section>

      <SimilarDestinations currentSlug={destination.slug} />
    </>
  );
}

export default function DestinationDetailPage({ params }: PageProps) {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-gold selection:text-black pb-20 lg:pb-0">
      <Navbar />

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="min-h-[70vh] flex items-center justify-center bg-black">
              <div className="w-8 h-8 border-2 border-[#FFD700] border-t-transparent rounded-full animate-spin" />
            </div>
          }
        >
          <DestinationContent paramsPromise={params} />
        </Suspense>
      </main>

      <Footer variant="editorial" />
    </div>
  );
}
