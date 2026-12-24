import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import DestinationHero from "@/components/destination-detail/DestinationHero";
import DestinationArticle from "@/components/destination-detail/DestinationArticle";
import DestinationEnquirySidebar from "@/components/destination-detail/DestinationEnquirySidebar";
import DestinationEnquiryForm from "@/components/destination-detail/DestinationEnquiryForm";
import SimilarDestinations from "@/components/destination-detail/SimilarDestinations";
import JsonLd from "@/components/seo/JsonLd";
import {
  getAllDestinations,
  getAllRedirects,
  getPublishedGuidesList,
  getPublishedPackagesList,
  getSeoSettings,
} from "@/lib/cms/store";
import { getDestinationBySlug } from "@/data/destinationsData";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/breadcrumbs";
import {
  buildFaqPageJsonLd,
  buildTouristDestinationJsonLd,
} from "@/lib/seo/structured-data";
import { findMatchingRedirect } from "@/lib/seo/redirects";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const all = await getAllDestinations();
  const published = all.filter((d) => d.published !== false);
  if (published.length === 0) {
    return [{ slug: "__placeholder__" }];
  }
  return published.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [settings, all] = await Promise.all([
    getSeoSettings(),
    getAllDestinations(),
  ]);
  const dest = getDestinationBySlug(slug, all);

  if (!dest || dest.published === false) {
    return {
      title: "Destination Not Found | Joshy Tours & Travels LLP",
      robots: { index: false, follow: false },
    };
  }

  return buildPageMetadata({
    routePath: `/destinations/${dest.slug}`,
    defaultTitle: `${dest.name} Tour Packages & Travel Guide | Joshy Travels`,
    defaultDescription: dest.introSummary || dest.tagline,
    defaultImage: dest.coverImage,
    overrides: dest.seo,
    settings,
    modifiedTime: dest.updatedAt,
  });
}

export default async function DestinationDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [allDestinations, packages, guides, settings, redirects] =
    await Promise.all([
      getAllDestinations(),
      getPublishedPackagesList(),
      getPublishedGuidesList(),
      getSeoSettings(),
      getAllRedirects(),
    ]);

  const destination = getDestinationBySlug(slug, allDestinations);
  if (!destination || destination.published === false) {
    const redirectRule = findMatchingRedirect(
      `/destinations/${slug}`,
      redirects
    );
    if (redirectRule) {
      permanentRedirect(redirectRule.destinationPath);
    }
    notFound();
  }

  const relatedPackages = packages.filter(
    (p) =>
      p.destinationSlug === destination.slug ||
      destination.relatedPackageSlugs?.includes(p.slug)
  );
  const relatedGuides = guides.filter((g) =>
    g.relatedDestinationSlugs.includes(destination.slug)
  );

  const breadcrumbSchema = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: "Destinations", path: "/destinations" },
      { name: destination.name, path: `/destinations/${destination.slug}` },
    ],
    settings.siteUrl
  );
  const destinationSchema = buildTouristDestinationJsonLd(
    destination,
    settings.siteUrl
  );
  const faqSchema = destination.faqs?.length
    ? buildFaqPageJsonLd(destination.faqs)
    : null;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-gold selection:text-black pb-20 lg:pb-0">
      <JsonLd
        data={
          faqSchema
            ? [breadcrumbSchema, destinationSchema, faqSchema]
            : [breadcrumbSchema, destinationSchema]
        }
      />

      <Navbar />

      <main className="flex-1">
        <DestinationHero destination={destination} />

        <section className="py-12 sm:py-16 bg-black">
          <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-8 space-y-12">
                <DestinationArticle
                  destination={destination}
                  relatedPackages={relatedPackages}
                  relatedGuides={relatedGuides}
                />
                <DestinationEnquiryForm destination={destination} />
              </div>

              <div className="lg:col-span-4">
                <DestinationEnquirySidebar destination={destination} />
              </div>
            </div>
          </div>
        </section>

        <SimilarDestinations
          currentSlug={destination.slug}
          allDestinations={allDestinations}
          preferredSlugs={destination.relatedDestinationSlugs}
        />
      </main>

      <Footer variant="editorial" />
    </div>
  );
}
