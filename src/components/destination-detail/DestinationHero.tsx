import Image from "next/image";
import Link from "next/link";
import { MapPin, Calendar, ChevronRight } from "lucide-react";
import type { DestinationGuide } from "@/data/destinationsData";

interface DestinationHeroProps {
  destination: DestinationGuide;
}

export default function DestinationHero({ destination }: DestinationHeroProps) {
  return (
    <section className="relative pt-32 pb-16 sm:pt-40 sm:pb-20 overflow-hidden bg-black text-white">
      {/* Full-bleed Editorial Cover Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src={destination.coverImage || "/images/packages/switzerland-hd.jpg"}
          alt={destination.name}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-45 scale-100"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/50" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,transparent_0%,rgba(0,0,0,0.8)_100%)]" />
      </div>

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-white/60 font-medium"
        >
          <Link href="/" className="py-2 sm:py-0 inline-flex items-center hover:text-gold transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-white/30" />
          <Link href="/destinations" className="py-2 sm:py-0 inline-flex items-center hover:text-gold transition-colors">
            Destinations
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-white/30" />
          <span className="text-gold truncate max-w-[200px] sm:max-w-none">
            {destination.name}
          </span>
        </nav>

        {/* Region & Category Eyebrow */}
        <div className="flex flex-wrap items-center gap-3 mb-4 text-xs">
          <span className="uppercase tracking-[0.2em] text-gold font-semibold">
            {destination.categoryLabel}
          </span>
          <span className="text-white/30">&middot;</span>
          <div className="flex items-center gap-1.5 text-white/80">
            <MapPin className="w-3.5 h-3.5 text-gold" />
            <span>{destination.countryOrRegion}</span>
          </div>
        </div>

        {/* Destination Title */}
        <h1 className="font-heading text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white max-w-4xl leading-[1.08]">
          {destination.name}
        </h1>

        {/* Short Intro Summary */}
        <p className="mt-5 text-base sm:text-xl font-editorial italic text-white/85 max-w-3xl leading-relaxed">
          &ldquo;{destination.introSummary}&rdquo;
        </p>

        {/* Subtle Editorial Metadata Strip */}
        <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center gap-6 text-xs text-white/70">
          {destination.duration && (
            <div className="sm:pr-6 sm:border-r sm:border-white/15">
              <span className="text-[10px] uppercase tracking-widest text-gold block mb-0.5 font-semibold">
                Suggested Duration
              </span>
              <span className="text-sm font-semibold text-white">
                {destination.duration}
              </span>
            </div>
          )}

          <div>
            <span className="text-[10px] uppercase tracking-widest text-white/45 block mb-0.5">
              Trip Style
            </span>
            <span className="text-sm font-semibold text-white">
              100% Custom-Tailored Journey
            </span>
          </div>

          {destination.bestTimeToVisit && (
            <div className="flex items-start gap-2.5 sm:pl-6 sm:border-l sm:border-white/15">
              <Calendar className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] uppercase tracking-widest text-white/45 block mb-0.5">
                  Best Time to Visit
                </span>
                <span className="text-sm font-medium text-white/90">
                  {destination.bestTimeToVisit}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
