import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import DestinationHero from "@/components/destination-detail/DestinationHero";
import DestinationArticle from "@/components/destination-detail/DestinationArticle";
import DestinationEnquirySidebar from "@/components/destination-detail/DestinationEnquirySidebar";
import DestinationEnquiryForm from "@/components/destination-detail/DestinationEnquiryForm";
import SimilarDestinations from "@/components/destination-detail/SimilarDestinations";
import PackageDetailView from "@/components/packages/PackageDetailView";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import Image from "next/image";
import { getAuthenticatedAdmin } from "@/lib/auth";
import {
  getAllDestinations,
  getAllGuides,
  getAllPackages,
  getBusinessProfile,
} from "@/lib/cms/store";

interface PreviewPageProps {
  params: Promise<{ type: string; slug: string }>;
}

async function PreviewContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ type: string; slug: string }>;
}) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const { type, slug } = await paramsPromise;
  const [destinations, packages, guides, profile] = await Promise.all([
    getAllDestinations(),
    getAllPackages(),
    getAllGuides(),
    getBusinessProfile(),
  ]);

  if (type === "destinations") {
    const dest = destinations.find((d) => d.slug === slug);
    if (!dest) notFound();
    const relatedPackages = packages.filter((p) => p.destinationSlug === dest.slug);
    return (
      <>
        <div className="bg-amber-500 text-black text-center text-xs font-bold uppercase tracking-wider py-2 px-4 relative z-50">
          Admin Preview — Status: {dest.published !== false ? "Published" : "Draft (404 Publicly)"}
        </div>
        <DestinationHero destination={dest} />
        <section className="py-12 sm:py-16 bg-black">
          <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-8 space-y-12">
                <DestinationArticle destination={dest} relatedPackages={relatedPackages} />
                <DestinationEnquiryForm destination={dest} />
              </div>
              <div className="lg:col-span-4">
                <DestinationEnquirySidebar destination={dest} />
              </div>
            </div>
          </div>
        </section>
        <SimilarDestinations currentSlug={dest.slug} allDestinations={destinations} />
      </>
    );
  }

  if (type === "packages") {
    const pkg = packages.find((p) => p.slug === slug);
    if (!pkg) notFound();
    const related = packages.filter((p) => p.slug !== pkg.slug).slice(0, 3);
    return (
      <>
        <div className="bg-amber-500 text-black text-center text-xs font-bold uppercase tracking-wider py-2 px-4 relative z-50">
          Admin Preview — Status: {pkg.published ? "Published" : "Draft (404 Publicly)"}
        </div>
        <PackageDetailView
          pkg={pkg}
          relatedPackages={related}
          whatsappNumber={profile.whatsappNumber}
        />
      </>
    );
  }

  if (type === "guides") {
    const guide = guides.find((g) => g.slug === slug);
    if (!guide) notFound();
    return (
      <>
        <div className="bg-amber-500 text-black text-center text-xs font-bold uppercase tracking-wider py-2 px-4 relative z-50">
          Admin Preview — Status: {guide.published ? "Published" : "Draft (404 Publicly)"}
        </div>
        <article className="pt-32 pb-24 max-w-4xl mx-auto px-6 sm:px-10">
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
          <h1 className="font-heading text-3xl sm:text-5xl font-bold text-white leading-tight mb-4">
            {guide.title}
          </h1>
          <p className="text-base text-white/75 mb-6">{guide.excerpt}</p>
          <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden my-8 border border-white/10">
            <Image
              src={guide.featuredImage || "/images/hero/hero-hd.jpg"}
              alt={guide.imageAlt || guide.title}
              fill
              sizes="(max-width: 900px) 100vw, 850px"
              className="object-cover"
            />
          </div>
          <div className="space-y-5 text-white/85">
            {guide.blocks.map((block) =>
              block.type === "heading" ? (
                <h2 key={block.id} className="font-heading text-2xl font-bold text-white pt-4">
                  {block.text}
                </h2>
              ) : block.type === "list" ? (
                <ul key={block.id} className="space-y-2 pl-4">
                  {(block.items || []).map((item, i) => (
                    <li key={i} className="text-base">• {item}</li>
                  ))}
                </ul>
              ) : (
                <p key={block.id} className="text-base font-light text-white/80">
                  {block.text}
                </p>
              )
            )}
          </div>
        </article>
      </>
    );
  }

  notFound();
}

export default function AdminPreviewPage({ params }: PreviewPageProps) {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-gold selection:text-black">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="min-h-[70vh] flex items-center justify-center bg-black">
              <div className="w-8 h-8 border-2 border-[#FFD700] border-t-transparent rounded-full animate-spin" />
            </div>
          }
        >
          <PreviewContent paramsPromise={params} />
        </Suspense>
      </main>
      <Footer variant="editorial" />
    </div>
  );
}
