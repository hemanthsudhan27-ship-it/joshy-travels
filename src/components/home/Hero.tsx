"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import homeData from "@/data/home.json";
import { sanitizeHref } from "@/lib/validation";

const MOBILE_PORTRAIT_MEDIA_QUERY =
  "(max-width: 767px) and (max-aspect-ratio: 1/1), (max-width: 1023px) and (max-aspect-ratio: 4/5)";

export default function Hero() {
  const { hero } = homeData;
  const ctaHref = sanitizeHref(hero.buttonHref, "/packages");

  const commonImageConfig = {
    alt: "Explore the World with Joshy Travels - Mountain Sunset",
    sizes: "100vw",
    loading: "eager" as const,
    fetchPriority: "high" as const,
  };

  const { props: desktopProps } = getImageProps({
    ...commonImageConfig,
    src: "/images/hero/hero-hd.jpg",
    width: 1376,
    height: 768,
  });

  const {
    props: { srcSet: mobileSrcSet },
  } = getImageProps({
    ...commonImageConfig,
    src: "/images/hero/hero-hd-mobile.png",
    width: 941,
    height: 1672,
  });

  return (
    <section className="relative min-h-[100dvh] md:min-h-screen flex items-end pb-10 sm:pb-14 pt-28 [@media(orientation:landscape)]:items-center [@media(orientation:landscape)]:pt-24 [@media(orientation:landscape)]:pb-12 md:items-center md:pt-24 md:pb-12 overflow-hidden bg-black">
      {/* Background Photography with Responsive Art Direction & Depth Overlays */}
      <div className="absolute inset-0 z-0">
        <picture className="absolute inset-0 block w-full h-full">
          <source
            media={MOBILE_PORTRAIT_MEDIA_QUERY}
            srcSet={mobileSrcSet}
            sizes="100vw"
          />
          <img
            {...desktopProps}
            alt={desktopProps.alt}
            className="absolute inset-0 w-full h-full object-cover object-[66%_62%] md:object-center opacity-95 md:opacity-85 scale-100 transition-transform duration-1000 ease-out"
          />
        </picture>

        {/* Cinematic Gradient Scrims for Text Readability & Pure Black Fusion */}
        <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent z-10 w-3/4" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/25 md:from-black md:via-transparent md:to-black/50 z-10" />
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
          <h1 className="font-display font-extrabold text-[30px] sm:text-4xl md:text-5xl lg:text-[54px] tracking-tight leading-[1.1] uppercase text-white">
            {hero.titleLine1} {hero.titleLine2}
            <br />
            <span className="text-gold">{hero.titleLine3}</span>
          </h1>

          {/* Primary CTA */}
          <div className="pt-2">
            <Link
              href={ctaHref}
              className="inline-flex items-center gap-3 px-6 py-3.5 sm:px-8 sm:py-4 rounded-lg bg-gold text-black font-semibold text-sm sm:text-base tracking-wide hover:bg-[#ffe033] hover:shadow-[0_0_30px_rgba(255,215,0,0.35)] transition-all duration-300 group"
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
