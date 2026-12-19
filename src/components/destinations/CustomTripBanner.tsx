"use client";

import { useState } from "react";
import { ArrowRight, Compass, MessageCircle } from "lucide-react";
import EnquiryModal from "@/components/common/EnquiryModal";

export default function CustomTripBanner() {
  const [modalOpen, setModalOpen] = useState(false);

  const whatsappMessage = encodeURIComponent(
    "Hello Joshy Travels, I would like to plan a custom-tailored trip."
  );
  const whatsappUrl = `https://wa.me/917907318843?text=${whatsappMessage}`;

  return (
    <>
      <section className="relative z-10 bg-black py-20 sm:py-28 border-t border-white/10 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 text-gold text-xs uppercase tracking-[0.25em] font-semibold mb-4">
              <Compass className="w-4 h-4" />
              <span>100% Bespoke Travel Planning</span>
            </div>

            <h2 className="font-display font-bold text-3xl sm:text-5xl md:text-6xl text-white tracking-tight leading-[1.1] mb-6">
              Have Another Place{" "}
              <span className="text-gold font-editorial italic font-normal">
                in Mind?
              </span>
            </h2>

            <p className="font-body text-base sm:text-lg text-white/75 leading-relaxed mb-10 max-w-2xl mx-auto">
              Every journey we plan is built from scratch — tailored to your travel dates, preferred stays, pace, and budget across any destination worldwide.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-lg bg-gold text-black font-semibold text-sm sm:text-base tracking-wide hover:bg-[#ffe033] hover:shadow-[0_0_30px_rgba(255,215,0,0.35)] transition-all duration-300 group cursor-pointer"
              >
                <span>Plan Custom Trip</span>
                <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-lg border border-white/20 text-white font-medium text-sm sm:text-base hover:border-gold hover:text-gold transition-all duration-300 group"
              >
                <MessageCircle className="w-4 h-4 text-gold" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <EnquiryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultDestination="Custom Multi-Destination Itinerary"
      />
    </>
  );
}
