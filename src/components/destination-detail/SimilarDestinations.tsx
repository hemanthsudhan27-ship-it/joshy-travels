import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import {
  destinationsData,
  getPublishedDestinations,
  type DestinationGuide,
} from "@/data/destinationsData";

interface SimilarDestinationsProps {
  currentSlug: string;
  allDestinations?: DestinationGuide[];
  preferredSlugs?: string[];
}

export default function SimilarDestinations({
  currentSlug,
  allDestinations = destinationsData,
  preferredSlugs = [],
}: SimilarDestinationsProps) {
  const published = getPublishedDestinations(allDestinations).filter(
    (d) => d.slug !== currentSlug
  );

  const preferred = preferredSlugs
    .map((slug) => published.find((d) => d.slug === slug))
    .filter((d): d is DestinationGuide => Boolean(d));

  const remaining = published.filter(
    (d) => !preferred.some((p) => p.slug === d.slug)
  );

  const others = [...preferred, ...remaining].slice(0, 3);

  if (others.length === 0) return null;

  return (
    <section className="py-16 sm:py-24 border-t border-white/10 bg-black">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-gold font-medium block mb-2">
              Continue Exploring
            </span>
            <h2 className="font-heading text-2xl sm:text-4xl font-bold text-white">
              More Destinations to Tailor
            </h2>
          </div>

          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 text-sm text-gold font-medium hover:text-white transition-colors"
          >
            <span>Explore All Destinations</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {others.map((item: DestinationGuide) => (
            <Link
              key={item.id}
              href={`/destinations/${item.slug}`}
              className="group rounded-2xl bg-white/[0.02] border border-white/10 hover:border-gold/50 transition-all duration-300 overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <Image
                  src={item.coverImage}
                  alt={item.imageAlt || item.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 420px"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 text-xs text-white/80 flex items-center gap-1 font-medium">
                  <MapPin className="w-3 h-3 text-gold" />
                  <span className="truncate max-w-[240px]">
                    {item.countryOrRegion}
                  </span>
                </div>
              </div>

              <div className="p-5 flex flex-col justify-between flex-1">
                <div>
                  <h3 className="font-heading text-lg font-bold text-white group-hover:text-gold transition-colors mb-2">
                    {item.name}
                  </h3>
                  <p className="text-xs text-white/60 line-clamp-2 mb-4 font-light leading-relaxed">
                    {item.tagline}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-white/60">
                    {item.duration || "Custom Itinerary"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-gold group-hover:translate-x-0.5 transition-transform font-medium">
                    <span>Read Guide</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
