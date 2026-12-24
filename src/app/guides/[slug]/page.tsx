import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowRight, Calendar, User } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import {
  getAllGuides,
  getAllRedirects,
  getBusinessProfile,
  getPublishedDestinationsList,
  getPublishedPackagesList,
  getSeoSettings,
} from "@/lib/cms/store";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/breadcrumbs";
import {
  buildArticleJsonLd,
  buildFaqPageJsonLd,
} from "@/lib/seo/structured-data";
import { findMatchingRedirect } from "@/lib/seo/redirects";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const guides = await getAllGuides();
  const published = guides.filter((g) => g.published);
  if (published.length === 0) {
    return [{ slug: "__placeholder__" }];
  }
  return published.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [settings, guides] = await Promise.all([
    getSeoSettings(),
    getAllGuides(),
  ]);
  const guide = guides.find((g) => g.slug === slug);

  if (!guide || !guide.published) {
    return {
      title: "Travel Guide Not Found | Joshy Tours & Travels LLP",
      robots: { index: false, follow: false },
    };
  }

  return buildPageMetadata({
    routePath: `/guides/${guide.slug}`,
    defaultTitle: `${guide.title} | Joshy Travels`,
    defaultDescription: guide.excerpt,
    defaultImage: guide.featuredImage,
    overrides: guide.seo,
    settings,
    ogType: "article",
    publishedTime: guide.publishedAt,
    modifiedTime: guide.updatedAt,
  });
}

export default async function GuideDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [guides, destinations, packages, settings, profile, redirects] =
    await Promise.all([
      getAllGuides(),
      getPublishedDestinationsList(),
      getPublishedPackagesList(),
      getSeoSettings(),
      getBusinessProfile(),
      getAllRedirects(),
    ]);

  const guide = guides.find((g) => g.slug === slug);
  if (!guide || !guide.published) {
    const redirectRule = findMatchingRedirect(`/guides/${slug}`, redirects);
    if (redirectRule) {
      permanentRedirect(redirectRule.destinationPath);
    }
    notFound();
  }

  const relatedDest = destinations.filter((d) =>
    guide.relatedDestinationSlugs.includes(d.slug)
  );
  const relatedPkgs = packages.filter((p) =>
    guide.relatedPackageSlugs.includes(p.slug)
  );

  const breadcrumbSchema = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: "Travel Guides", path: "/guides" },
      { name: guide.title, path: `/guides/${guide.slug}` },
    ],
    settings.siteUrl
  );
  const articleSchema = buildArticleJsonLd(guide, profile, settings.siteUrl);
  const faqSchema =
    guide.faqs.length > 0 ? buildFaqPageJsonLd(guide.faqs) : null;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-gold selection:text-black">
      <JsonLd
        data={
          faqSchema
            ? [breadcrumbSchema, articleSchema, faqSchema]
            : [breadcrumbSchema, articleSchema]
        }
      />

      <Navbar />

      <main className="flex-1">
        <article className="pt-32 pb-24">
          <div className="max-w-4xl mx-auto px-6 sm:px-10">
            <Breadcrumbs
              className="mb-6"
              items={[
                { name: "Home", path: "/" },
                { name: "Travel Guides", path: "/guides" },
                { name: guide.title, path: `/guides/${guide.slug}` },
              ]}
            />

            <span className="text-xs uppercase tracking-[0.2em] text-gold font-semibold block mb-3">
              {guide.category}
            </span>
            <h1 className="font-heading text-3xl sm:text-5xl font-bold text-white leading-tight mb-5">
              {guide.title}
            </h1>
            <p className="text-base sm:text-lg text-white/75 font-light leading-relaxed mb-6">
              {guide.excerpt}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-white/60 pb-8 border-b border-white/10">
              <span className="inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-gold" />
                {guide.author}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-gold" />
                Updated {guide.updatedAt.slice(0, 10)}
              </span>
            </div>

            <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden my-8 border border-white/10 bg-zinc-950">
              <Image
                src={guide.featuredImage || "/images/hero/hero-hd.jpg"}
                alt={guide.imageAlt || guide.title}
                fill
                priority
                sizes="(max-width: 900px) 100vw, 850px"
                className="object-cover"
              />
            </div>

            <div className="space-y-6 text-white/85 leading-relaxed">
              {guide.blocks.map((block) => {
                if (block.type === "heading") {
                  return (
                    <h2
                      key={block.id}
                      className="font-heading text-2xl sm:text-3xl font-bold text-white pt-4"
                    >
                      {block.text}
                    </h2>
                  );
                }
                if (block.type === "list") {
                  return (
                    <ul key={block.id} className="space-y-2.5 pl-4">
                      {(block.items || []).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-base">
                          <span className="w-1.5 h-1.5 rounded-full bg-gold shrink-0 mt-2.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  );
                }
                if (block.type === "callout") {
                  return (
                    <div
                      key={block.id}
                      className="p-5 rounded-xl bg-zinc-950 border border-gold/35 text-sm text-white/90"
                    >
                      {block.text}
                    </div>
                  );
                }
                if (block.type === "image" && block.imageUrl) {
                  return (
                    <figure key={block.id} className="my-6">
                      <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-white/10">
                        <Image
                          src={block.imageUrl}
                          alt={block.imageAlt || guide.title}
                          fill
                          sizes="(max-width: 900px) 100vw, 850px"
                          className="object-cover"
                        />
                      </div>
                      {block.caption && (
                        <figcaption className="text-xs text-white/55 mt-2">
                          {block.caption}
                        </figcaption>
                      )}
                    </figure>
                  );
                }
                return (
                  <p key={block.id} className="text-base font-light text-white/80">
                    {block.text}
                  </p>
                );
              })}
            </div>

            {guide.faqs.length > 0 && (
              <section className="mt-12 pt-8 border-t border-white/10 space-y-4">
                <h2 className="font-heading text-2xl font-bold text-white">
                  Frequently Asked Questions
                </h2>
                {guide.faqs.map((f, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-xl bg-zinc-950 border border-white/10"
                  >
                    <h3 className="font-heading text-base font-bold text-white mb-1.5">
                      {f.question}
                    </h3>
                    <p className="text-sm text-white/75 font-light leading-relaxed">
                      {f.answer}
                    </p>
                  </div>
                ))}
              </section>
            )}

            {(relatedDest.length > 0 || relatedPkgs.length > 0) && (
              <section className="mt-12 pt-8 border-t border-white/10 space-y-4">
                <h2 className="font-heading text-xl font-bold text-white">
                  Related Destinations &amp; Tour Packages
                </h2>
                <div className="flex flex-wrap gap-3">
                  {relatedDest.map((d) => (
                    <Link
                      key={d.id}
                      href={`/destinations/${d.slug}`}
                      className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gold/40 bg-gold/10 text-gold text-xs font-semibold hover:bg-gold hover:text-black transition-colors"
                    >
                      <span>{d.name} Destination Guide</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ))}
                  {relatedPkgs.map((p) => (
                    <Link
                      key={p.id}
                      href={`/packages/${p.slug}`}
                      className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/15 text-white text-xs font-semibold hover:border-gold hover:text-gold transition-colors"
                    >
                      <span>{p.name}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        </article>
      </main>

      <Footer variant="editorial" />
    </div>
  );
}
