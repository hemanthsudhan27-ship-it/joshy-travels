"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import {
  destinationsData,
  getPublishedDestinations,
  type DestinationGuide,
} from "@/data/destinationsData";
import EnquiryModal from "@/components/common/EnquiryModal";

const filterCategories = [
  { key: "all", label: "All Destinations" },
  { key: "international", label: "International Tours" },
  { key: "domestic", label: "Domestic India Tours" },
];

interface DestinationsCatalogProps {
  initialDestinations?: DestinationGuide[];
}

export default function DestinationsCatalog({
  initialDestinations,
}: DestinationsCatalogProps) {
  const [destinations, setDestinations] = useState<DestinationGuide[]>(
    initialDestinations && initialDestinations.length > 0
      ? initialDestinations
      : getPublishedDestinations(destinationsData)
  );
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [selectedDestination, setSelectedDestination] = useState<DestinationGuide | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    async function loadFresh() {
      try {
        const res = await fetch("/api/admin/destinations");
        if (res.ok) {
          const json = await res.json();
          if (json.items && Array.isArray(json.items) && json.items.length > 0) {
            setDestinations(getPublishedDestinations(json.items));
          }
        }
      } catch {
        // Fallback to static destinationsData
      }
    }
    loadFresh();
  }, []);

  const filteredDestinations =
    activeFilter === "all"
      ? destinations
      : destinations.filter((d) => d.category === activeFilter);

  const handleOpenEnquiry = (dest: DestinationGuide) => {
    setSelectedDestination(dest);
    setIsModalOpen(true);
  };

  return (
    <>
      <section className="relative z-10 bg-black pt-10 pb-20 sm:pt-12 sm:pb-28 border-t border-white/10">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
          {/* Category Filter Tabs */}
          <div className="flex items-center justify-start sm:justify-center gap-2 sm:gap-3 overflow-x-auto pb-4 mb-12 no-scrollbar">
            {filterCategories.map((tab) => {
              const isActive = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveFilter(tab.key)}
                  className={`min-h-[44px] px-5 py-2.5 inline-flex items-center rounded-lg text-xs sm:text-sm font-semibold tracking-wide whitespace-nowrap transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "bg-gold text-black shadow-[0_0_20px_rgba(255,215,0,0.3)]"
                      : "bg-white/[0.04] text-white/75 border border-white/10 hover:border-gold/50 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {filteredDestinations.length === 0 ? (
            <div className="text-center py-20 border border-white/10 rounded-2xl bg-zinc-950">
              <p className="text-white/60 text-sm mb-4">
                No destination guides matched this category yet.
              </p>
              <button
                type="button"
                onClick={() => setActiveFilter("all")}
                className="px-5 py-2.5 rounded-lg bg-gold text-black text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Show All Destinations
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredDestinations.map((dest) => {
                const displayImage =
                  dest.coverImage || "/images/destinations/malaysia.jpg";

                return (
                  <article
                    key={dest.id}
                    className="group relative rounded-2xl bg-zinc-950 border border-white/10 hover:border-gold/60 overflow-hidden flex flex-col justify-between transition-all duration-500 hover:-translate-y-1.5 shadow-2xl"
                  >
                    {/* Cover Image */}
                    <Link
                      href={`/destinations/${dest.slug}`}
                      className="block relative aspect-[4/3] w-full overflow-hidden"
                    >
                      <Image
                        src={displayImage}
                        alt={dest.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 420px"
                        className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
                    </Link>

                    {/* Card Body */}
                    <div className="p-6 sm:p-7 flex flex-col justify-between flex-1">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider text-gold font-semibold mb-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{dest.countryOrRegion}</span>
                          </div>
                          {dest.duration && (
                            <span className="text-white/60 font-medium shrink-0">
                              {dest.duration}
                            </span>
                          )}
                        </div>

                        <Link href={`/destinations/${dest.slug}`}>
                          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white group-hover:text-gold transition-colors duration-200 mb-3 leading-tight">
                            {dest.name}
                          </h2>
                        </Link>

                        <p className="text-sm text-white/70 font-light leading-relaxed mb-6 line-clamp-3">
                          {dest.tagline}
                        </p>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                        <Link
                          href={`/destinations/${dest.slug}`}
                          className="min-h-[44px] py-2 inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-gold transition-colors"
                        >
                          <span>Read Guide</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleOpenEnquiry(dest)}
                          className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-gold text-black text-xs font-bold hover:bg-white transition-colors cursor-pointer"
                        >
                          <span>Plan Custom Trip</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <EnquiryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        defaultDestination={selectedDestination?.name || "Switzerland"}
        destinationSlug={selectedDestination?.slug}
      />
    </>
  );
}
