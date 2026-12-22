"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, Users, Briefcase, Mountain, Palmtree, Landmark } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import aboutJson from "@/data/about.json";

const SPECIALTIES = [
  { icon: Users, label: "Leisurely Family Vacations" },
  { icon: Mountain, label: "Adventurous Getaways" },
  { icon: Briefcase, label: "Corporate Tours" },
  { icon: Compass, label: "Custom-Planned Holidays" },
  { icon: Palmtree, label: "Serene Retreats" },
  { icon: Landmark, label: "Cultural Deep-Dives" },
];

export default function OurStory() {
  const { story } = aboutJson;
  const sectionRef = useRef<HTMLElement | null>(null);
  const imageWrapperRef = useRef<HTMLDivElement | null>(null);
  const textColRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (imageWrapperRef.current) {
        gsap.from(imageWrapperRef.current, {
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            end: "bottom 20%",
            scrub: 1,
          },
          y: 40,
          scale: 0.96,
          ease: "none",
        });
      }

      if (textColRef.current) {
        gsap.from(textColRef.current.children, {
          scrollTrigger: {
            trigger: textColRef.current,
            start: "top 80%",
            toggleActions: "play none none none",
          },
          opacity: 0,
          y: 30,
          duration: 0.9,
          stagger: 0.14,
          ease: "power3.out",
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative z-10 bg-black py-20 sm:py-32 overflow-hidden border-t border-white/10"
    >
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left: Signature Parallelogram Masked Image */}
          <div className="lg:col-span-5 relative">
            <div
              ref={imageWrapperRef}
              className="relative w-full h-[340px] sm:h-[460px] lg:h-[540px] will-change-transform"
            >
              <div className="w-full h-full relative lg:clip-parallelogram rounded-2xl lg:rounded-none overflow-hidden shadow-2xl border border-white/10 lg:border-0">
                <Image
                  src={story.image || "/images/about/about-story-hd.jpg"}
                  alt="Joshy Tours & Travels LLP - Scenic Travel Destinations"
                  fill
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-cover object-center transition-transform duration-700 ease-out hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Right: Main About Narrative */}
          <div ref={textColRef} className="lg:col-span-7 flex flex-col justify-center">
            <span className="text-[11px] sm:text-[12px] tracking-[0.25em] uppercase font-semibold text-gold block mb-4">
              {story.overline}
            </span>

            <h2 className="font-display font-bold text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-[1.1] mb-6">
              {story.titlePrefix}
              <br />
              <span className="text-gold font-editorial italic font-normal">
                {story.titleAccent}
              </span>
            </h2>

            <div className="space-y-5 font-body text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl font-normal mb-8">
              <p>{story.paragraph1}</p>
              <p className="text-white/75">{story.paragraph2}</p>
            </div>

            {/* Priority Statement Callout */}
            <blockquote className="p-5 sm:p-6 rounded-2xl bg-zinc-950/90 border border-gold/35 mb-8 max-w-2xl">
              <p className="font-editorial italic text-xl sm:text-2xl text-white leading-snug">
                &ldquo;At Joshy Tours &amp; Travels, your journey is our priority. Let us take care of the details so you can focus on the experience.&rdquo;
              </p>
            </blockquote>

            {/* Travel Specialties Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-8 max-w-2xl">
              {SPECIALTIES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs sm:text-sm text-white/85"
                  >
                    <Icon className="w-4 h-4 text-gold shrink-0" />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>

            <div>
              <Link
                href="/destinations"
                className="min-h-[44px] py-2 inline-flex items-center gap-2.5 text-gold font-medium text-base hover:text-white transition-colors duration-200 group"
              >
                <span>Explore Destinations</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
