"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import aboutJson from "@/data/about.json";

export default function AboutHero() {
  const { hero } = aboutJson;
  const containerRef = useRef<HTMLElement | null>(null);
  const imageRef = useRef<HTMLDivElement | null>(null);
  const line1Ref = useRef<HTMLSpanElement | null>(null);
  const line2Ref = useRef<HTMLSpanElement | null>(null);
  const descRef = useRef<HTMLParagraphElement | null>(null);
  const overlineRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const ctx = gsap.context(() => {
      if (imageRef.current) {
        gsap.from(imageRef.current, {
          scale: 1.12,
          duration: 2.2,
          ease: "power2.out",
        });
      }

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from(overlineRef.current, {
        opacity: 0,
        y: 20,
        duration: 0.8,
        delay: 0.15,
      })
        .from(
          [line1Ref.current, line2Ref.current],
          {
            opacity: 0,
            y: 36,
            duration: 0.9,
            stagger: 0.18,
          },
          "-=0.4"
        )
        .from(
          descRef.current,
          {
            opacity: 0,
            y: 22,
            duration: 0.85,
          },
          "-=0.5"
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative min-h-[82vh] lg:min-h-[92vh] flex items-center justify-between overflow-hidden bg-black pt-32 pb-20"
    >
      {/* Background Photography with Golden Mountain Peak */}
      <div ref={imageRef} className="absolute inset-0 z-0 will-change-transform">
        <Image
          src={hero.image || "/images/about/about-hero-hd.jpg"}
          alt="About Joshy Tours & Travels LLP - Mountain Ridge at Sunset"
          fill
          priority
          className="object-cover object-right md:object-center opacity-85"
        />

        {/* Gradient Scrims: Left Black Fade for High Contrast Typography */}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-transparent w-full md:w-3/4 z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/60 z-10" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black to-transparent z-10" />
      </div>

      {/* Main Content Container */}
      <div className="relative z-20 max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 w-full">
        <div className="max-w-3xl">
          {/* Overline */}
          <span
            ref={overlineRef}
            className="text-[11px] sm:text-[13px] tracking-[0.24em] uppercase font-semibold text-gold block mb-5"
          >
            {hero.overline}
          </span>

          {/* Large Editorial Headline */}
          <h1 className="font-display font-extrabold text-[32px] sm:text-5xl md:text-6xl lg:text-7xl tracking-tight leading-[1.06] uppercase text-white mb-6 sm:mb-8">
            <span ref={line1Ref} className="block overflow-hidden">
              {hero.titlePrefix}
            </span>
            <span
              ref={line2Ref}
              className="block overflow-hidden text-gold font-editorial italic lowercase tracking-normal text-[40px] sm:text-6xl md:text-7xl lg:text-8xl font-semibold mt-1"
            >
              <span className="capitalize">{hero.titleAccent.split(" ")[0]}</span>{" "}
              {hero.titleAccent.split(" ").slice(1).join(" ")}
            </span>
          </h1>

          {/* Narrative Summary */}
          <p
            ref={descRef}
            className="font-body text-base sm:text-lg md:text-xl text-white/80 max-w-2xl leading-relaxed font-normal"
          >
            {hero.description}
          </p>
        </div>
      </div>
    </section>
  );
}
