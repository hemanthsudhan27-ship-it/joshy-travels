import Image from "next/image";
import { CheckCircle2, Calendar, Compass, ShieldCheck, Sparkles } from "lucide-react";
import type { DestinationGuide } from "@/data/destinationsData";

interface DestinationArticleProps {
  destination: DestinationGuide;
}

export default function DestinationArticle({ destination }: DestinationArticleProps) {
  const gallery = (destination.galleryImages || []).filter(Boolean);

  return (
    <div className="space-y-10">
      {/* 2. ABOUT THE PLACE */}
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
                  alt={`${destination.name} view ${idx + 1}`}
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

      {/* 3. WHY VISIT [PLACE NAME]? */}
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

      {/* 4. WHY TRAVEL WITH US? */}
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
