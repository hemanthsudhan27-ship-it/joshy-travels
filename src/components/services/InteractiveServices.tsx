"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { ArrowRight, MessageCircle, CheckCircle2, Calendar } from "lucide-react";
import servicesJson from "@/data/services.json";
import EnquiryModal from "@/components/common/EnquiryModal";

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  category: string;
  description: string;
  highlights?: string[];
  image: string;
  slug: string;
}

export const servicesData: ServiceItem[] = servicesJson.services as ServiceItem[];

export default function InteractiveServices() {
  const [services, setServices] = useState<ServiceItem[]>(servicesData);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [modalOpen, setModalOpen] = useState(false);

  // Sync live updates from Admin Services CMS
  useEffect(() => {
    async function loadFresh() {
      try {
        const res = await fetch("/api/admin/services");
        if (res.ok) {
          const json = await res.json();
          if (
            json.data?.services &&
            Array.isArray(json.data.services) &&
            json.data.services.length > 0
          ) {
            setServices(json.data.services);
          }
        }
      } catch {
        // Fallback to bundled services.json
      }
    }
    loadFresh();
  }, []);

  // Activate service matching URL hash if present (e.g. /services#flights-to-anywhere)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;
    const idx = services.findIndex((s) => s.id === hash || s.slug === hash);
    if (idx !== -1) {
      setActiveIndex(idx);
    }
  }, [services]);

  const activeService = services[activeIndex] || services[0];

  const getWhatsappUrl = (title: string) => {
    const msg = encodeURIComponent(
      `Hello Joshy Travels, I would like to enquire about your ${title} service.`
    );
    return `https://wa.me/917907318843?text=${msg}`;
  };

  return (
    <>
      <section className="relative z-10 bg-black pt-10 pb-20 sm:pt-12 sm:pb-32">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
          {/* Section Heading */}
          <div className="mb-14 sm:mb-20 max-w-2xl">
            <span className="text-[11px] sm:text-[12px] tracking-[0.25em] uppercase font-semibold text-white/60 block mb-3">
              INTERACTIVE SERVICE DISCOVERY
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl md:text-5xl text-white tracking-tight leading-tight">
              Everything You Need.
              <br />
              <span className="text-gold font-editorial italic font-normal">
                One Travel Partner.
              </span>
            </h2>
          </div>

          {/* 2-Column Split: Left Index + Right Detailed Visual Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* LEFT COLUMN — 8 SERVICES INDEX (6 cols) */}
            <div className="lg:col-span-6 divide-y divide-white/10 border-y border-white/10">
              {services.map((service, index) => {
                const isActive = activeIndex === index;

                return (
                  <div
                    key={service.id}
                    id={service.id}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => setActiveIndex(index)}
                    className={`group relative py-6 sm:py-7 px-4 sm:px-5 cursor-pointer transition-all duration-300 flex items-center justify-between gap-4 ${
                      isActive
                        ? "bg-white/[0.03] pl-6 sm:pl-7 border-l-2 border-l-gold"
                        : "hover:bg-white/[0.015]"
                    }`}
                  >
                    <div className="flex items-center gap-4 sm:gap-6 min-w-0">
                      <span
                        className={`font-display text-sm font-semibold tracking-widest transition-colors duration-200 shrink-0 ${
                          isActive ? "text-gold" : "text-white/40 group-hover:text-gold"
                        }`}
                      >
                        {service.number}
                      </span>

                      <div className="min-w-0">
                        <h3
                          className={`font-display font-bold text-lg sm:text-xl md:text-2xl tracking-tight transition-colors duration-200 leading-snug ${
                            isActive ? "text-gold" : "text-white group-hover:text-gold"
                          }`}
                        >
                          {service.title}
                        </h3>
                        <span className="text-[11px] uppercase tracking-[0.2em] font-medium text-white/45 block mt-1">
                          {service.category}
                        </span>
                      </div>
                    </div>

                    <div
                      className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-300 shrink-0 ${
                        isActive
                          ? "border-gold bg-gold text-black shadow-[0_0_15px_rgba(255,215,0,0.3)]"
                          : "border-white/20 text-white/60 group-hover:border-gold group-hover:text-gold"
                      }`}
                    >
                      <ArrowRight
                        className={`w-4 h-4 transition-transform duration-300 ${
                          isActive ? "translate-x-0.5" : "group-hover:translate-x-1"
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* RIGHT COLUMN — DETAILED SERVICE PANEL (6 cols, Sticky on Desktop) */}
            <div className="lg:col-span-6 lg:sticky lg:top-28">
              <div className="rounded-2xl overflow-hidden bg-zinc-950 border border-white/15 shadow-2xl">
                {/* Visual Crossfade Frame */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
                  {services.map((service, index) => (
                    <div
                      key={service.id}
                      className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                        activeIndex === index
                          ? "opacity-100 z-10 scale-100"
                          : "opacity-0 z-0 pointer-events-none scale-105"
                      } transition-transform duration-1000`}
                    >
                      <Image
                        src={service.image}
                        alt={service.title}
                        fill
                        unoptimized
                        sizes="(max-width: 1024px) 100vw, 620px"
                        className="object-cover object-center"
                        priority={index === 0}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-black/30 to-transparent" />
                    </div>
                  ))}
                </div>

                {/* Detailed Service Breakdown */}
                <div className="p-6 sm:p-8 space-y-6">
                  <div>
                    <span className="text-xs uppercase tracking-[0.22em] font-semibold text-gold block mb-2">
                      {activeService.number} &nbsp;&middot;&nbsp; {activeService.category}
                    </span>
                    <h4 className="font-display font-bold text-2xl sm:text-3xl text-white mb-3 leading-tight">
                      {activeService.title}
                    </h4>
                    <p className="font-body text-sm text-white/75 leading-relaxed font-light">
                      {activeService.description}
                    </p>
                  </div>

                  {/* Detailed Key Highlights */}
                  {activeService.highlights && activeService.highlights.length > 0 && (
                    <div className="pt-5 border-t border-white/10">
                      <span className="text-[11px] uppercase tracking-[0.2em] text-white/50 font-semibold block mb-3.5">
                        What We Handle For You
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {activeService.highlights.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2.5 text-xs text-white/85 leading-relaxed"
                          >
                            <CheckCircle2 className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* CTAs */}
                  <div className="pt-5 border-t border-white/10 flex flex-wrap items-center gap-3">
                    <a
                      href={getWhatsappUrl(activeService.title)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-gold text-black font-semibold text-xs sm:text-sm tracking-wide hover:bg-white transition-all duration-300 group"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Enquire on WhatsApp</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => setModalOpen(true)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/20 text-white font-medium text-xs sm:text-sm hover:border-gold hover:text-gold transition-colors cursor-pointer"
                    >
                      <Calendar className="w-4 h-4 text-gold" />
                      <span>Plan Custom Trip</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <EnquiryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultDestination={activeService.title}
      />
    </>
  );
}
