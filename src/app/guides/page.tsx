import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import {
  getPageSeoEntry,
  getPublishedGuidesList,
  getSeoSettings,
} from "@/lib/cms/store";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/breadcrumbs";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, pageSeo] = await Promise.all([
    getSeoSettings(),
    getPageSeoEntry("guides"),
  ]);

  return buildPageMetadata({
    routePath: "/guides",
    defaultTitle:
      "Kerala & Travel Planning Guides from Calicut | Joshy Tours & Travels LLP",
    defaultDescription:
      "Practical travel planning guides covering Kerala tour packages from Calicut, Wayanad weekend trips from Kozhikode, Munnar seasons, houseboats, and Calicut Airport departures.",
    defaultImage: "/images/about/about-hero-hd.jpg",
    overrides: pageSeo?.seo,
    settings,
  });
}

export default async function GuidesPage() {
  const [settings, guides] = await Promise.all([
    getSeoSettings(),
    getPublishedGuidesList(),
  ]);

  const breadcrumbSchema = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: "Travel Guides", path: "/guides" },
    ],
    settings.siteUrl
  );

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-gold selection:text-black">
      <JsonLd data={breadcrumbSchema} />
      <Navbar />

      <main className="flex-1">
        <section className="relative pt-36 pb-16 sm:pt-44 sm:pb-20 overflow-hidden bg-black text-white">
          <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
            <Breadcrumbs
              className="mb-6"
              items={[
                { name: "Home", path: "/" },
                { name: "Travel Guides", path: "/guides" },
              ]}
            />

            <div className="flex items-center gap-3 mb-5">
              <span className="h-px w-8 bg-gold" />
              <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.25em] text-gold font-medium">
                <BookOpen className="w-3.5 h-3.5" />
                Editorial Travel Resources
              </span>
            </div>

            <h1 className="font-heading text-4xl sm:text-6xl font-bold tracking-tight leading-[1.08] max-w-4xl">
              Travel{" "}
              <span className="text-gold font-serif italic font-normal">
                Guides &amp; Tips.
              </span>
            </h1>
            <p className="mt-6 text-base sm:text-lg text-white/75 max-w-2xl font-light leading-relaxed">
              Practical trip-planning notes from our Kozhikode and Thamarassery travel coordinators covering Kerala routes, seasonal advice, and international departures.
            </p>
          </div>
        </section>

        <section className="py-12 pb-24 border-t border-white/10">
          <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
            {guides.length === 0 ? (
              <div className="p-10 rounded-2xl bg-zinc-950 border border-white/10 text-center max-w-2xl mx-auto">
                <h2 className="font-heading text-2xl font-bold text-white mb-3">
                  New Travel Guides Coming Soon
                </h2>
                <p className="text-sm text-white/70 mb-6 leading-relaxed">
                  Our team is currently reviewing upcoming Kerala, Wayanad, Munnar, and international guides. Meanwhile, browse our curated destination guides and tour packages.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href="/destinations/kerala"
                    className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gold text-black text-xs font-bold"
                  >
                    <span>Kerala Tour Guide</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href="/packages"
                    className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-white/20 text-white text-xs font-semibold hover:border-gold hover:text-gold"
                  >
                    <span>Browse Packages</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {guides.map((guide) => (
                  <article
                    key={guide.id}
                    className="group rounded-2xl bg-zinc-950 border border-white/10 hover:border-gold/60 overflow-hidden flex flex-col justify-between transition-all duration-300"
                  >
                    <Link
                      href={`/guides/${guide.slug}`}
                      className="block relative aspect-[16/10] w-full overflow-hidden"
                    >
                      <Image
                        src={guide.featuredImage || "/images/hero/hero-hd.jpg"}
                        alt={guide.imageAlt || guide.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 420px"
                        className="object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </Link>
                    <div className="p-6 flex flex-col justify-between flex-1">
                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-gold font-semibold block mb-2">
                          {guide.category}
                        </span>
                        <Link href={`/guides/${guide.slug}`}>
                          <h2 className="font-heading text-xl font-bold text-white group-hover:text-gold transition-colors mb-2 leading-snug">
                            {guide.title}
                          </h2>
                        </Link>
                        <p className="text-sm text-white/70 font-light line-clamp-3 mb-5">
                          {guide.excerpt}
                        </p>
                      </div>
                      <Link
                        href={`/guides/${guide.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold hover:text-white pt-3 border-t border-white/10"
                      >
                        <span>Read Article</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer variant="editorial" />
    </div>
  );
}
