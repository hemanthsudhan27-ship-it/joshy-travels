"use client";

import { useState } from "react";
import { MessageCircle, Calendar, ShieldCheck, PhoneCall, Sparkles } from "lucide-react";
import type { DestinationGuide } from "@/data/destinationsData";
import EnquiryModal from "@/components/common/EnquiryModal";

interface DestinationEnquirySidebarProps {
  destination: DestinationGuide;
}

export default function DestinationEnquirySidebar({
  destination,
}: DestinationEnquirySidebarProps) {
  const [modalOpen, setModalOpen] = useState(false);

  const scrollToForm = () => {
    const el = document.getElementById("custom-trip-enquiry");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      setModalOpen(true);
    }
  };

  return (
    <>
      {/* Desktop Sticky Sidebar Widget */}
      <aside className="sticky top-28 p-7 rounded-2xl bg-zinc-950 border border-gold/40 shadow-2xl backdrop-blur-md">
        <div className="mb-4 pb-4 border-b border-white/10">
          <span className="text-[11px] uppercase tracking-[0.22em] text-gold block font-semibold mb-1.5">
            Custom-Tailored Trip
          </span>
          <h3 className="font-heading text-2xl font-bold text-white leading-tight">
            Plan Your {destination.name} Journey
          </h3>
        </div>

        <p className="text-xs sm:text-sm text-white/70 mb-6 font-light leading-relaxed">
          No fixed schedules or cookie-cutter plans. Tell us when you want to travel, who is joining, and how you like to explore — we design the entire trip around you.
        </p>

        {/* Action Buttons */}
        <div className="space-y-3 mb-6">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-gold text-black font-semibold text-sm hover:bg-white transition-all duration-200 group cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 transition-transform group-hover:scale-110" />
            <span>Enquire About This Place</span>
          </button>

          <button
            type="button"
            onClick={scrollToForm}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg border border-white/20 text-white font-medium text-sm hover:border-gold hover:text-gold transition-colors cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-gold" />
            <span>Use Enquiry Form Below</span>
          </button>
        </div>

        {/* Value Assurance */}
        <div className="space-y-3 pt-6 border-t border-white/10 text-xs text-white/70">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-gold shrink-0" />
            <span>100% Personalized Itinerary</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-gold shrink-0" />
            <span>Flights, Hotels, Transfers &amp; Visas Handled</span>
          </div>
          <div className="flex items-center gap-2.5">
            <PhoneCall className="w-4 h-4 text-gold shrink-0" />
            <span>Direct WhatsApp Travel Concierge</span>
          </div>
        </div>
      </aside>

      {/* Mobile Fixed Bottom Action Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-black/95 backdrop-blur-xl border-t border-white/15 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="text-[10px] uppercase tracking-wider text-gold block font-semibold">
            Custom Trip
          </span>
          <span className="font-heading text-sm font-bold text-white block truncate">
            {destination.name}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-gold text-black text-xs font-bold hover:bg-white transition-colors cursor-pointer shrink-0"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>Enquire About This Place</span>
        </button>
      </div>

      <EnquiryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultDestination={destination.name}
        destinationSlug={destination.slug}
      />
    </>
  );
}
