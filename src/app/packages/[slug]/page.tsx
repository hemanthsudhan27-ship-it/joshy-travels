import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PackageDetailView from "@/components/packages/PackageDetailView";
import JsonLd from "@/components/seo/JsonLd";
import {
  getAllDestinations,
  getAllPackages,
  getAllRedirects,
  getBusinessProfile,
  getSeoSettings,
} from "@/lib/cms/store";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/breadcrumbs";
import {
  buildFaqPageJsonLd,
  buildTouristTripJsonLd,
} from "@/lib/seo/structured-data";
import { findMatchingRedirect } from "@/lib/seo/redirects";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const packages = await getAllPackages();
  const published = packages.filter((p) => p.published);
  if (published.length === 0) {
    return [{ slug: "__placeholder__" }];
  }
  return published.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [settings, packages] = await Promise.all([
    getSeoSettings(),
    getAllPackages(),
  ]);
  const pkg = packages.find((p) => p.slug === slug);

  if (!pkg || !pkg.published) {
    return {
      title: "Package Not Found | Joshy Tours & Travels LLP",
      robots: { index: false, follow: false },
    };
  }

  return buildPageMetadata({
    routePath: `/packages/${pkg.slug}`,
    defaultTitle: `${pkg.name} (${pkg.durationLabel}) | Joshy Travels`,
    defaultDescription: pkg.description,
    defaultImage: pkg.heroImage,
    overrides: pkg.seo,
    settings,
    modifiedTime: pkg.updatedAt,
  });
}

export default async function PackageDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [packages, destinations, settings, profile, redirects] =
    await Promise.all([
      getAllPackages(),
      getAllDestinations(),
      getSeoSettings(),
      getBusinessProfile(),
      getAllRedirects(),
    ]);

  const pkg = packages.find((p) => p.slug === slug);
  if (!pkg || !pkg.published) {
    const matchingDestination = destinations.find(
      (d) => d.slug === slug && d.published !== false
    );
    if (matchingDestination) {
      permanentRedirect(`/destinations/${matchingDestination.slug}`);
    }

    const redirectRule = findMatchingRedirect(`/packages/${slug}`, redirects);
    if (redirectRule) {
      permanentRedirect(redirectRule.destinationPath);
    }

    notFound();
  }

  const publishedOthers = packages.filter((p) => p.published && p.slug !== pkg.slug);
  const preferred = pkg.relatedPackageSlugs
    .map((s) => publishedOthers.find((p) => p.slug === s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const relatedPackages = [
    ...preferred,
    ...publishedOthers.filter((p) => !preferred.some((r) => r.slug === p.slug)),
  ].slice(0, 3);

  const breadcrumbSchema = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: "Tour Packages", path: "/packages" },
      { name: pkg.name, path: `/packages/${pkg.slug}` },
    ],
    settings.siteUrl
  );
  const tripSchema = buildTouristTripJsonLd(pkg, profile, settings.siteUrl);
  const faqSchema = pkg.faqs.length > 0 ? buildFaqPageJsonLd(pkg.faqs) : null;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-gold selection:text-black">
      <JsonLd
        data={
          faqSchema
            ? [breadcrumbSchema, tripSchema, faqSchema]
            : [breadcrumbSchema, tripSchema]
        }
      />

      <Navbar />

      <main className="flex-1">
        <PackageDetailView
          pkg={pkg}
          relatedPackages={relatedPackages}
          whatsappNumber={profile.whatsappNumber}
        />
      </main>

      <Footer variant="editorial" />
    </div>
  );
}
