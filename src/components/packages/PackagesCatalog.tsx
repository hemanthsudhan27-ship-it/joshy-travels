"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import EnquiryModal from "@/components/common/EnquiryModal";
import type { TourPackage } from "@/types/seo";

interface PackagesCatalogProps {
  packages: TourPackage[];
}

export default function PackagesCatalog({ packages }: PackagesCatalogProps) {
  const categories = Array.from(new Set(packages.map((p) => p.category)));
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [modalPkg, setModalPkg] = useState<TourPackage | null>(null);

  const visiblePackages =
    selectedCategory === "all"
      ? packages
      : packages.filter((p) => p.category === selectedCategory);

  return (
    <>
      <section className="relative z-10 bg-black pt-10 pb-20 sm:pt-12 sm:pb-28 border-t border-white/10">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
          {/* Category Filter Chips (Client-side state only, avoids crawlable URL permutations) */}
          {categories.length > 1 && (
            <div className="flex items-center justify-start sm:justify-center gap-2 sm:gap-3 overflow-x-auto pb-4 mb-12 no-scrollbar">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`min-h-[44px] px-5 py-2.5 inline-flex items-center rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === "all"
                    ? "bg-gold text-black shadow-[0_0_20px_rgba(255,215,0,0.3)]"
                    : "bg-white/[0.04] text-white/75 border border-white/10 hover:border-gold/50 hover:text-white"
                }`}
              >
                All Packages ({packages.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[44px] px-5 py-2.5 inline-flex items-center rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-gold text-black shadow-[0_0_20px_rgba(255,215,0,0.3)]"
                      : "bg-white/[0.04] text-white/75 border border-white/10 hover:border-gold/50 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {visiblePackages.length === 0 ? (
            <div className="text-center py-20 border border-white/10 rounded-2xl bg-zinc-950">
              <p className="text-white/70 text-sm mb-4">
                No tour packages are currently published in this category.
              </p>
              <Link
                href="/contact"
                className="min-h-[44px] inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gold text-black text-xs font-bold uppercase tracking-wider"
              >
                Request Custom Itinerary
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {visiblePackages.map((pkg) => (
                <article
                  key={pkg.id}
                  className="group rounded-2xl bg-zinc-950 border border-white/10 hover:border-gold/60 overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 shadow-2xl"
                >
                  <Link
                    href={`/packages/${pkg.slug}`}
                    className="block relative aspect-[4/3] w-full overflow-hidden"
                  >
                    <Image
                      src={pkg.heroImage || "/images/packages/bali-hd.jpg"}
                      alt={pkg.imageAlt || pkg.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 420px"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
                    <span className="absolute top-4 left-4 text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full bg-black/75 border border-gold/40 text-gold">
                      {pkg.category}
                    </span>
                  </Link>

                  <div className="p-6 sm:p-7 flex flex-col justify-between flex-1">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] uppercase tracking-wider text-white/60 font-semibold mb-2">
                        <span className="inline-flex items-center gap-1 text-gold">
                          <Clock className="w-3.5 h-3.5" />
                          {pkg.durationLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 truncate max-w-[180px]">
                          <MapPin className="w-3.5 h-3.5 text-gold shrink-0" />
                          {pkg.departureCity}
                        </span>
                      </div>

                      <Link href={`/packages/${pkg.slug}`}>
                        <h2 className="font-display font-bold text-xl sm:text-2xl text-white group-hover:text-gold transition-colors mb-3 leading-snug">
                          {pkg.name}
                        </h2>
                      </Link>

                      <p className="text-sm text-white/70 font-light leading-relaxed mb-5 line-clamp-3">
                        {pkg.description}
                      </p>

                      {pkg.priceType !== "on_request" &&
                        typeof pkg.price === "number" &&
                        pkg.price > 0 && (
                          <p className="text-xs font-semibold text-gold mb-4">
                            {pkg.priceType === "starting_from"
                              ? "Starting from "
                              : ""}
                            {pkg.currency || "INR"} {pkg.price.toLocaleString("en-IN")}
                          </p>
                        )}
                    </div>

                    <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                      <Link
                        href={`/packages/${pkg.slug}`}
                        className="min-h-[44px] py-2 inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-gold transition-colors"
                      >
                        <span>View Itinerary</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => setModalPkg(pkg)}
                        className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-gold text-black text-xs font-bold hover:bg-white transition-colors cursor-pointer"
                      >
                        <span>Enquire</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <EnquiryModal
        isOpen={Boolean(modalPkg)}
        onClose={() => setModalPkg(null)}
        defaultDestination={modalPkg?.name || "Kerala Tour Package"}
        packageSlug={modalPkg?.slug}
      />
    </>
  );
}
