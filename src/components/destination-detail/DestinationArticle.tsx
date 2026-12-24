import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Calendar,
  Compass,
  ShieldCheck,
  Sparkles,
  MapPin,
  ArrowRight,
  Clock,
  Lightbulb,
} from "lucide-react";
import type { DestinationGuide } from "@/data/destinationsData";
import type { TourPackage, TravelGuide } from "@/types/seo";

interface DestinationArticleProps {
  destination: DestinationGuide;
  relatedPackages?: TourPackage[];
  relatedGuides?: TravelGuide[];
}

export default function DestinationArticle({
  destination,
  relatedPackages = [],
  relatedGuides = [],
}: DestinationArticleProps) {
  const gallery = (destination.galleryImages || []).filter(Boolean);
  const attractions = destination.attractions || [];
  const sampleItineraries = destination.sampleItineraries || [];
  const travelTips = destination.travelTips || [];
  const faqs = destination.faqs || [];

  return (
    <div className="space-y-10">
      {/* ABOUT THE PLACE */}
      <article className="p-7 sm:p-10 rounded-2xl bg-white/[0.02] border border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <span className="h-px w-8 bg-gold" />
          <span className="text-xs uppercase tracking-[0.25em] text-gold font-medium">
            Destination Guide
          </span>
        </div>

        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-6">
          About {destination.name}
        </h2>

        <div className="space-y-4 text-white/80 text-base sm:text-lg leading-relaxed font-light">
          {destination.overviewParagraphs.map((para, index) => (
            <p key={index}>{para}</p>
          ))}
        </div>

        {gallery.length > 1 && (
          <div className="mt-8 pt-8 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {gallery.slice(0, 3).map((imgUrl, idx) => (
              <div
                key={idx}
                className="relative aspect-[4/3] rounded-xl overflow-hidden border border-white/10 bg-zinc-950"
              >
                <Image
                  src={imgUrl}
                  alt={
                    destination.imageAlt ||
                    `${destination.name} view ${idx + 1}`
                  }
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 280px"
                  className="object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
            ))}
          </div>
        )}
      </article>

      {/* EXPERIENCES & HIGHLIGHTS */}
      <section className="p-7 sm:p-10 rounded-2xl bg-white/[0.02] border border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <span className="h-px w-8 bg-gold" />
          <span className="text-xs uppercase tracking-[0.25em] text-gold font-medium">
            Experiences &amp; Highlights
          </span>
        </div>

        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-4">
          Why You Should Travel to {destination.name}
        </h2>

        {destination.whyVisitIntro && (
          <p className="text-white/75 text-sm sm:text-base leading-relaxed font-light mb-6">
            {destination.whyVisitIntro}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {destination.highlights.map((highlight, index) => (
            <div
              key={index}
              className="p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-gold/30 transition-colors flex items-start gap-3"
            >
              <div className="w-5 h-5 rounded-full bg-gold/15 text-gold flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
              <span className="text-sm text-white/85 font-medium leading-snug">
                {highlight}
              </span>
            </div>
          ))}
        </div>

        {destination.bestTimeToVisit && (
          <div className="mt-8 p-5 rounded-xl bg-zinc-950 border border-gold/25 flex items-start gap-3.5">
            <Calendar className="w-5 h-5 text-gold shrink-0 mt-0.5" />
            <div>
              <span className="text-xs uppercase tracking-wider text-gold font-semibold block mb-1">
                Best Time to Visit
              </span>
              <p className="text-sm text-white/80 font-light leading-relaxed">
                {destination.bestTimeToVisit}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* KEY ATTRACTIONS & REGIONS */}
      {attractions.length > 0 && (
        <section className="p-7 sm:p-10 rounded-2xl bg-white/[0.02] border border-white/10">
          <div className="flex items-center gap-3 mb-4">
            <span className="h-px w-8 bg-gold" />
            <span className="text-xs uppercase tracking-[0.25em] text-gold font-medium">
              Key Destinations &amp; Hubs
            </span>
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-6">
            Places Covered in {destination.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {attractions.map((item, idx) => (
              <div
                key={idx}
                className="p-5 rounded-xl bg-zinc-950 border border-white/10 hover:border-gold/40 transition-colors"
              >
                <div className="flex items-center gap-2 mb-2 text-gold">
                  <MapPin className="w-4 h-4 shrink-0" />
                  <h3 className="font-heading font-bold text-base text-white">
                    {item.name}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-white/75 leading-relaxed font-light">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SAMPLE ITINERARIES & PICKUP */}
      {(sampleItineraries.length > 0 || destination.pickupAndDeparture) && (
        <section className="p-7 sm:p-10 rounded-2xl bg-white/[0.02] border border-white/10 space-y-6">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-gold" />
              <span className="text-xs uppercase tracking-[0.25em] text-gold font-medium">
                Suggested Routes
              </span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white">
              Sample {destination.name} Itinerary Ideas
            </h2>
          </div>

          {sampleItineraries.length > 0 && (
            <div className="space-y-4">
              {sampleItineraries.map((it, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl bg-zinc-950 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-gold font-semibold">
                      <Clock className="w-3.5 h-3.5" />
                      {it.duration}
                    </span>
                    <h3 className="font-heading text-lg font-bold text-white">
                      {it.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                      {it.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {destination.pickupAndDeparture && (
            <div className="p-5 rounded-xl bg-zinc-950 border border-gold/25">
              <span className="text-xs uppercase tracking-wider text-gold font-semibold block mb-1">
                Pickup &amp; Departure Logistics
              </span>
              <p className="text-sm text-white/80 leading-relaxed font-light">
                {destination.pickupAndDeparture}
              </p>
            </div>
          )}
        </section>
      )}

      {/* RELATED TOUR PACKAGES */}
      {relatedPackages.length > 0 && (
        <section className="p-7 sm:p-10 rounded-2xl bg-white/[0.02] border border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <span className="text-xs uppercase tracking-[0.25em] text-gold font-medium block mb-2">
                Curated Packages
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white">
                {destination.name} Tour Packages
              </h2>
            </div>
            <Link
              href="/packages"
              className="text-xs text-gold hover:text-white inline-flex items-center gap-1.5 font-semibold"
            >
              <span>All Packages</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {relatedPackages.map((pkg) => (
              <Link
                key={pkg.id}
                href={`/packages/${pkg.slug}`}
                className="group p-5 rounded-xl bg-zinc-950 border border-white/10 hover:border-gold/50 transition-all flex flex-col justify-between gap-3"
              >
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-gold font-semibold block mb-1">
                    {pkg.category} · {pkg.durationLabel}
                  </span>
                  <h3 className="font-heading font-bold text-base text-white group-hover:text-gold transition-colors mb-2">
                    {pkg.name}
                  </h3>
                  <p className="text-xs text-white/65 line-clamp-2 leading-relaxed">
                    {pkg.description}
                  </p>
                </div>
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-gold font-semibold">
                  <span>View Itinerary</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* TRAVEL TIPS */}
      {travelTips.length > 0 && (
        <section className="p-7 sm:p-10 rounded-2xl bg-white/[0.02] border border-white/10">
          <div className="flex items-center gap-2 text-gold text-xs uppercase tracking-[0.25em] font-semibold mb-4">
            <Lightbulb className="w-4 h-4" />
            <span>Practical Planning Tips</span>
          </div>
          <ul className="space-y-3">
            {travelTips.map((tip, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-sm text-white/80 leading-relaxed"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-gold shrink-0 mt-2" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* RELATED TRAVEL GUIDES */}
      {relatedGuides.length > 0 && (
        <section className="p-7 sm:p-10 rounded-2xl bg-white/[0.02] border border-white/10">
          <span className="text-xs uppercase tracking-[0.25em] text-gold font-medium block mb-2">
            Further Reading
          </span>
          <h2 className="font-heading text-2xl font-bold text-white mb-5">
            Helpful Travel Guides
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {relatedGuides.map((g) => (
              <Link
                key={g.id}
                href={`/guides/${g.slug}`}
                className="p-4 rounded-xl bg-zinc-950 border border-white/10 hover:border-gold/50 transition-colors block"
              >
                <span className="text-[10px] uppercase tracking-wider text-gold font-semibold block mb-1">
                  {g.category}
                </span>
                <span className="font-heading text-sm font-bold text-white block mb-1">
                  {g.title}
                </span>
                <span className="text-xs text-white/60 line-clamp-2">
                  {g.excerpt}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* VISIBLE DESTINATION FAQS */}
      {faqs.length > 0 && (
        <section className="p-7 sm:p-10 rounded-2xl bg-white/[0.02] border border-white/10">
          <span className="text-xs uppercase tracking-[0.25em] text-gold font-medium block mb-2">
            Frequently Asked Questions
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-6">
            {destination.name} Travel FAQs
          </h2>
          <div className="space-y-4">
            {faqs.map((f, idx) => (
              <div
                key={idx}
                className="p-5 rounded-xl bg-zinc-950 border border-white/10"
              >
                <h3 className="font-heading text-base font-bold text-white mb-2">
                  {f.question}
                </h3>
                <p className="text-sm text-white/75 leading-relaxed font-light">
                  {f.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* WHY TRAVEL WITH US */}
      <section className="p-7 sm:p-10 rounded-2xl bg-zinc-950 border border-gold/30">
        <div className="flex items-center gap-3 mb-4">
          <span className="h-px w-8 bg-gold" />
          <span className="text-xs uppercase tracking-[0.25em] text-gold font-medium">
            The Joshy Travels Difference
          </span>
        </div>

        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-5">
          Why You Should Travel With Us
        </h2>

        <p className="text-white/85 text-base sm:text-lg leading-relaxed font-light mb-8">
          {destination.whyTravelWithUs}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-white/10 text-xs">
          <div className="flex items-start gap-3">
            <Compass className="w-4 h-4 text-gold shrink-0 mt-0.5" />
            <div>
              <span className="text-white font-semibold block mb-0.5">
                Personalized Itineraries
              </span>
              <span className="text-white/60 leading-relaxed">
                Built from scratch around your preferred pace, stays, and interests.
              </span>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-gold shrink-0 mt-0.5" />
            <div>
              <span className="text-white font-semibold block mb-0.5">
                Seamless Logistics
              </span>
              <span className="text-white/60 leading-relaxed">
                Flights, vetted stays, transfers, and visa guidance coordinated together.
              </span>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-gold shrink-0 mt-0.5" />
            <div>
              <span className="text-white font-semibold block mb-0.5">
                Local Insight &amp; Care
              </span>
              <span className="text-white/60 leading-relaxed">
                Direct concierge assistance before departure and throughout your trip.
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
