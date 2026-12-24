"use client";

import {
  MessageCircle,
  Phone,
  Mail,
  Clock,
  MapPin,
  ArrowUpRight,
} from "lucide-react";
import defaultBusinessProfile from "@/data/business-profile.json";
import {
  buildContactNumbersDisplay,
  buildWhatsAppUrl,
} from "@/lib/site-info";
import type { BusinessProfileData } from "@/types/seo";

interface ContactInfoProps {
  profile?: BusinessProfileData;
}

export default function ContactInfo({
  profile = defaultBusinessProfile as BusinessProfileData,
}: ContactInfoProps) {
  const whatsappUrl = buildWhatsAppUrl(
    "Hello Joshy Travels! I'd like to consult with your travel coordinators for an upcoming trip.",
    profile.whatsappNumber
  );
  const contactNumbers = buildContactNumbersDisplay(profile);
  const activeBranches = profile.branches.filter((b) => b.active);

  return (
    <div className="space-y-8">
      {/* Introduction Card */}
      <div className="p-8 sm:p-10 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-sm">
        <span className="text-gold text-xs font-semibold tracking-[0.2em] uppercase block mb-3">
          Direct Channels
        </span>
        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-4">
          Speak With Our <br className="hidden sm:inline" />
          <span className="text-gold font-serif italic font-normal">
            Travel Coordinators
          </span>
        </h2>
        <p className="text-white/60 text-sm leading-relaxed mb-8">
          At {profile.legalName}, you deal directly with experienced travel specialists in Kozhikode (Calicut) and Thamarassery — dedicated to your trip from departure to safe return.
        </p>

        {/* WhatsApp Highlight Box */}
        <div className="p-6 rounded-xl bg-gradient-to-br from-gold/15 via-gold/5 to-transparent border border-gold/40 relative overflow-hidden group">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs uppercase tracking-wider text-gold font-semibold">
                  Fastest Response · WhatsApp
                </span>
              </div>
              <p className="text-white font-medium text-base mb-1">
                Chat with Our Calicut &amp; Thamarassery Team
              </p>
              <p className="text-white/75 text-xs mb-1">
                Primary WhatsApp:{" "}
                <span className="text-gold font-semibold">
                  {profile.whatsappDisplay}
                </span>
              </p>
              <p className="text-white/70 text-xs">
                Typical reply within 10–15 minutes during operating hours.
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center shrink-0 text-gold group-hover:scale-110 transition-transform">
              <MessageCircle className="w-5 h-5" />
            </div>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gold text-black font-semibold text-sm hover:bg-white transition-colors duration-200"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Open WhatsApp Chat</span>
            <ArrowUpRight className="w-4 h-4 ml-0.5" />
          </a>
        </div>
      </div>

      {/* Structural Channels List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Telephone */}
        <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-gold/40 transition-colors">
          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gold mb-4">
            <Phone className="w-5 h-5" />
          </div>
          <span className="text-xs uppercase tracking-wider text-white/50 block mb-2">
            Telephone Concierge
          </span>
          <div className="space-y-1">
            {contactNumbers.map((num) => (
              <div key={num.tel} className="flex flex-wrap items-center gap-2">
                <a
                  href={`tel:${num.tel}`}
                  className="text-white hover:text-gold text-sm sm:text-base font-semibold min-h-[36px] py-1 inline-flex items-center transition-colors whitespace-nowrap"
                >
                  {num.display}
                </a>
                {num.isPrimaryWhatsApp && (
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-gold border border-gold/40 bg-gold/10 px-2 py-0.5 rounded-full">
                    WhatsApp
                  </span>
                )}
              </div>
            ))}
          </div>
          <span className="text-xs text-white/50 mt-2 block">
            {activeBranches[0]?.openingHours || "Mon – Sat · 9 AM – 8 PM"}
          </span>
        </div>

        {/* Email */}
        <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-gold/40 transition-colors">
          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gold mb-4">
            <Mail className="w-5 h-5" />
          </div>
          <span className="text-xs uppercase tracking-wider text-white/50 block mb-1">
            Direct Email
          </span>
          <a
            href={`mailto:${profile.email}`}
            className="text-white hover:text-gold text-base font-semibold min-h-[44px] inline-flex items-center transition-colors break-all"
          >
            {profile.email}
          </a>
          <span className="text-xs text-white/50 mt-1 block">
            Official itinerary requests
          </span>
        </div>

        {/* Offices / Branches */}
        <div className="sm:col-span-2 p-6 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-gold/40 transition-colors">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gold shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-white/50 block">
                Our Offices
              </span>
              <span className="text-white text-base font-semibold block">
                {profile.legalName} Branches
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-white/10">
            {activeBranches.map((branch) => {
              const fullAddress = [
                branch.addressLine,
                branch.locality,
                branch.region,
                branch.postalCode,
              ]
                .filter(Boolean)
                .join(", ");

              return (
                <div key={branch.id} className="min-w-0 space-y-2">
                  <span className="text-[11px] uppercase tracking-[0.18em] text-gold font-semibold block">
                    {branch.name}
                  </span>
                  <address className="not-italic text-sm text-white/80 leading-relaxed break-words">
                    {fullAddress}
                  </address>
                  {branch.openingHours && (
                    <p className="text-xs text-white/55">
                      Hours: {branch.openingHours}
                    </p>
                  )}
                  {branch.googleMapsUrl && (
                    <a
                      href={branch.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-gold hover:text-white transition-colors pt-1"
                    >
                      <span>Get Directions</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Support */}
        <div className="sm:col-span-2 p-6 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-gold/40 transition-colors flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gold shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs uppercase tracking-wider text-white/50 block mb-0.5">
              On-Trip Travelers
            </span>
            <span className="text-white text-base font-semibold inline-block mr-2">
              24/7 Dedicated Care
            </span>
            <span className="text-xs text-white/50 inline-block">
              Personal trip coordinator assistance before and during travel
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
