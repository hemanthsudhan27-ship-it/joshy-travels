"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import homeData from "@/data/home.json";

export default function Hero() {
  const { hero } = homeData;

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-black pt-24 pb-12">
      {/* Background Photography with Depth Overlays */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/hero/hero-hd.jpg"
          alt="Explore the World with Joshy Travels - Mountain Sunset"
          fill
          priority
          className="object-cover object-right md:object-center opacity-85 scale-100 transition-transform duration-1000 ease-out"
        />

        {/* Cinematic Gradient Scrims for Text Readability & Pure Black Fusion */}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent z-10 w-full md:w-3/4" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/50 z-10" />
      </div>

      {/* Main Content Container */}
      <div className="relative z-20 max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 w-full flex items-center justify-between">
        <div className="max-w-2xl space-y-5">
          {/* Eyebrow */}
          <div>
            <span className="text-xs tracking-[0.25em] uppercase font-semibold text-white/70">
              {hero.overline}
            </span>
          </div>

          {/* Main Headline */}
          <h1 className="font-display font-extrabold text-4xl md:text-5xl lg:text-[54px] tracking-tight leading-[1.1] uppercase text-white">
            {hero.titleLine1} {hero.titleLine2}
            <br />
            <span className="text-gold">{hero.titleLine3}</span>
          </h1>

          {/* Subheadline */}
          <p className="font-body text-base md:text-lg text-white/80 max-w-md leading-relaxed font-normal">
            Curated journeys, seamless planning and unforgettable experiences across the globe.
          </p>

          {/* Primary CTA */}
          <div className="pt-2">
            <Link
              href={hero.buttonHref || "/packages"}
              className="inline-flex items-center gap-3.5 px-8 py-4 rounded-lg bg-gold text-black font-semibold text-sm sm:text-base tracking-wide hover:bg-[#ffe033] hover:shadow-[0_0_30px_rgba(255,215,0,0.35)] transition-all duration-300 group"
            >
              <span>{hero.buttonText}</span>
              <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1.5" />
            </Link>
          </div>
        </div>

        {/* Minimal Editorial Scroll Indicator (Right Edge) */}
        <div className="hidden lg:flex flex-col items-center gap-3 self-end mb-8 text-white/60">
          <span className="text-[11px] tracking-[0.25em] uppercase font-medium rotate-90 origin-bottom translate-y-3">
            Scroll
          </span>
          <div className="w-[1.5px] h-12 bg-white/30 relative overflow-hidden mt-6">
            <div className="w-full h-1/2 bg-gold animate-bounce" />
          </div>
        </div>
      </div>
    </section>
  );
}

