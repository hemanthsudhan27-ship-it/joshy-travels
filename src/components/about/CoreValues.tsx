"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import aboutJson from "@/data/about.json";

export default function CoreValues() {
  const { coreValues } = aboutJson;
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardsRef = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      cardsRef.current.forEach((el) => {
        if (!el) return;
        gsap.from(el, {
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            toggleActions: "play none none none",
          },
          opacity: 0,
          y: 40,
          duration: 0.9,
          ease: "power3.out",
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative z-10 bg-black py-24 sm:py-32 border-t border-white/10"
    >
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
        {/* Section Overline */}
        <span className="text-[11px] sm:text-[12px] tracking-[0.25em] uppercase font-semibold text-white/60 block mb-12 sm:mb-16">
          WHY TRAVEL WITH JOSHY TOURS &amp; TRAVELS LLP
        </span>

        {/* Spacious Editorial Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          {coreValues.map((val, idx) => {
            const words = val.title.split(" ");
            const lastWord = words.length > 1 ? words.pop() : "";
            const prefix = words.join(" ");

            return (
              <div
                key={val.number}
                ref={(el) => {
                  cardsRef.current[idx] = el;
                }}
                className="flex flex-col justify-between p-6 sm:p-12 rounded-2xl bg-zinc-950/60 border border-white/10 hover:border-gold/40 transition-colors duration-300"
              >
                <div>
                  <span className="font-display text-xs font-semibold tracking-widest text-gold uppercase block mb-4 sm:mb-6">
                    {val.number} &nbsp;/&nbsp; {val.subtitle}
                  </span>

                  <h3 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-tight mb-4 sm:mb-6">
                    {prefix}{" "}
                    {lastWord && (
                      <span className="text-gold font-editorial italic font-normal">
                        {lastWord}.
                      </span>
                    )}
                  </h3>
                </div>

                <p className="font-body text-base sm:text-lg text-white/75 leading-relaxed font-normal">
                  {val.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
