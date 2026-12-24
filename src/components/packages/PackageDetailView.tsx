"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  XCircle,
} from "lucide-react";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import EnquiryModal from "@/components/common/EnquiryModal";
import { buildWhatsAppUrl } from "@/lib/site-info";
import type { TourPackage } from "@/types/seo";

interface PackageDetailViewProps {
  pkg: TourPackage;
  relatedPackages: TourPackage[];
  whatsappNumber?: string;
}

export default function PackageDetailView({
  pkg,
  relatedPackages,
  whatsappNumber,
}: PackageDetailViewProps) {
  const [modalOpen, setModalOpen] = useState(false);

  const whatsappUrl = buildWhatsAppUrl(
    `Hello Joshy Travels! I would like details and a custom quote for the "${pkg.name}" (${pkg.durationLabel}) package.`,
    whatsappNumber
  );

  return (
    <>
      {/* Hero */}
      <section className="relative pt-32 pb-16 sm:pt-40 sm:pb-20 overflow-hidden bg-black text-white">
        <div className="absolute inset-0 z-0">
          <Image
            src={pkg.heroImage || "/images/packages/bali-hd.jpg"}
            alt={pkg.imageAlt || pkg.name}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/50" />
        </div>

        <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
          <Breadcrumbs
            className="mb-6"
            items={[
              { name: "Home", path: "/" },
              { name: "Tour Packages", path: "/packages" },
              { name: pkg.name, path: `/packages/${pkg.slug}` },
            ]}
          />

          <div className="flex flex-wrap items-center gap-3 mb-4 text-xs">
            <span className="uppercase tracking-[0.2em] text-gold font-semibold">
              {pkg.category} Package
            </span>
            <span className="text-white/30">&middot;</span>
            <span className="inline-flex items-center gap-1.5 text-white/80">
              <MapPin className="w-3.5 h-3.5 text-gold" />
              Departures: {pkg.departureCity}
            </span>
          </div>

          <h1 className="font-heading text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white max-w-4xl leading-[1.08]">
            {pkg.name}
          </h1>

          <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center gap-6 text-xs text-white/75">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gold" />
              <span className="text-sm font-semibold text-white">
                {pkg.durationLabel}
              </span>
            </div>

            {pkg.priceType !== "on_request" &&
            typeof pkg.price === "number" &&
            pkg.price > 0 ? (
              <div>
                <span className="text-[10px] uppercase tracking-widest text-gold block">
                  {pkg.priceType === "starting_from" ? "Starting From" : "Package Price"}
                </span>
                <span className="text-sm font-bold text-white">
                  {pkg.currency || "INR"} {pkg.price.toLocaleString("en-IN")}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gold" />
                <span className="text-sm font-medium text-white/90">
                  Custom Quote Based on Dates &amp; Group Size
                </span>
              </div>
            )}

            <div className="flex flex-wrap gap-3 sm:ml-auto">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-gold text-black font-semibold text-xs sm:text-sm hover:bg-white transition-colors cursor-pointer"
              >
                <span>Request Custom Quote</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-gold/50 text-gold font-semibold text-xs sm:text-sm hover:bg-gold hover:text-black transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Desk</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 sm:py-16 bg-black">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Content */}
            <div className="lg:col-span-8 space-y-10">
              <article className="p-7 sm:p-10 rounded-2xl bg-white/[0.02] border border-white/10">
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-4">
                  Package Overview
                </h2>
                <p className="text-white/80 text-base leading-relaxed font-light">
                  {pkg.description}
                </p>

                {pkg.highlights.length > 0 && (
                  <div className="mt-8 pt-6 border-t border-white/10">
                    <h3 className="font-heading text-lg font-bold text-white mb-4">
                      Key Highlights
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {pkg.highlights.map((h, i) => (
                        <div key={i} className="flex items-start gap-2.5 text-sm text-white/85">
                          <CheckCircle2 className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>

              {pkg.itinerary.length > 0 && (
                <section className="p-7 sm:p-10 rounded-2xl bg-white/[0.02] border border-white/10">
                  <span className="text-xs uppercase tracking-[0.25em] text-gold font-medium block mb-2">
                    Day-by-Day Plan
                  </span>
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-6">
                    Sample Itinerary
                  </h2>
                  <div className="space-y-4">
                    {pkg.itinerary.map((step) => (
                      <div
                        key={step.day}
                        className="p-5 rounded-xl bg-zinc-950 border border-white/10"
                      >
                        <span className="text-[11px] uppercase tracking-wider text-gold font-semibold block mb-1">
                          Day {step.day}
                        </span>
                        <h3 className="font-heading text-lg font-bold text-white mb-2">
                          {step.title}
                        </h3>
                        <p className="text-sm text-white/75 leading-relaxed font-light">
                          {step.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {(pkg.inclusions.length > 0 || pkg.exclusions.length > 0) && (
                <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {pkg.inclusions.length > 0 && (
                    <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10">
                      <h2 className="font-heading text-lg font-bold text-white mb-4">
                        What&apos;s Included
                      </h2>
                      <ul className="space-y-2.5 text-sm text-white/80">
                        {pkg.inclusions.map((inc, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {pkg.exclusions.length > 0 && (
                    <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10">
                      <h2 className="font-heading text-lg font-bold text-white mb-4">
                        Not Included
                      </h2>
                      <ul className="space-y-2.5 text-sm text-white/70">
                        {pkg.exclusions.map((exc, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <XCircle className="w-4 h-4 text-white/40 shrink-0 mt-0.5" />
                            <span>{exc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              )}

              {pkg.faqs.length > 0 && (
                <section className="p-7 sm:p-10 rounded-2xl bg-white/[0.02] border border-white/10">
                  <h2 className="font-heading text-2xl font-bold text-white mb-5">
                    Package FAQs
                  </h2>
                  <div className="space-y-4">
                    {pkg.faqs.map((faq, idx) => (
                      <div
                        key={idx}
                        className="p-5 rounded-xl bg-zinc-950 border border-white/10"
                      >
                        <h3 className="font-heading text-base font-bold text-white mb-1.5">
                          {faq.question}
                        </h3>
                        <p className="text-sm text-white/75 leading-relaxed font-light">
                          {faq.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Right Sidebar */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
              <div className="p-6 sm:p-7 rounded-2xl bg-zinc-950 border border-gold/30 space-y-5">
                <h2 className="font-heading text-xl font-bold text-white">
                  Customize This Package
                </h2>
                {pkg.pickupAndDrop && (
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-gold font-semibold block mb-1">
                      Pickup &amp; Drop
                    </span>
                    <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                      {pkg.pickupAndDrop}
                    </p>
                  </div>
                )}
                {pkg.accommodationSummary && (
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-gold font-semibold block mb-1">
                      Stays &amp; Comfort
                    </span>
                    <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                      {pkg.accommodationSummary}
                    </p>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gold text-black font-bold text-sm hover:bg-white transition-colors cursor-pointer"
                >
                  <span>Enquire Through WhatsApp</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <Link
                  href={`/destinations/${pkg.destinationSlug}`}
                  className="block text-center text-xs text-gold hover:text-white underline-offset-4 hover:underline"
                >
                  Explore {pkg.destinationSlug} Destination Guide &rarr;
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Related Packages */}
      {relatedPackages.length > 0 && (
        <section className="py-16 border-t border-white/10 bg-black">
          <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-8">
              Related Tour Packages
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPackages.map((item) => (
                <Link
                  key={item.id}
                  href={`/packages/${item.slug}`}
                  className="group p-6 rounded-2xl bg-zinc-950 border border-white/10 hover:border-gold/50 transition-all"
                >
                  <span className="text-[11px] uppercase tracking-wider text-gold font-semibold block mb-2">
                    {item.category} · {item.durationLabel}
                  </span>
                  <h3 className="font-heading text-lg font-bold text-white group-hover:text-gold transition-colors mb-2">
                    {item.name}
                  </h3>
                  <p className="text-xs text-white/65 line-clamp-2">
                    {item.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <EnquiryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultDestination={pkg.name}
        destinationSlug={pkg.destinationSlug}
        packageSlug={pkg.slug}
      />
    </>
  );
}
