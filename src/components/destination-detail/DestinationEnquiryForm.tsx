"use client";

import React, { useState, useEffect } from "react";
import {
  Compass,
  User,
  Phone,
  Mail,
  Users,
  Baby,
  CalendarDays,
  MessageCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import type { DestinationGuide } from "@/data/destinationsData";
import { buildWhatsAppUrl } from "@/lib/site-info";

interface DestinationEnquiryFormProps {
  destination: DestinationGuide;
}

export default function DestinationEnquiryForm({
  destination,
}: DestinationEnquiryFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    destination: destination.name,
    adults: "2",
    children: "0",
    preferredDate: "",
    message: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [todayStr, setTodayStr] = useState<string>("");

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setTodayStr(new Date().toISOString().split("T")[0]);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errs.name = "Please enter your full name.";
    }
    const cleanPhone = formData.phone.replace(/[\s-]/g, "");
    if (!cleanPhone || cleanPhone.length < 10) {
      errs.phone = "Please enter a valid phone or WhatsApp number (at least 10 digits).";
    }
    if (!formData.preferredDate) {
      errs.preferredDate = "Please select your preferred travel date or approximate departure.";
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errs.email = "Please enter a valid email address.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          destination: destination.name,
          destinationSlug: destination.slug,
        }),
      });

      const childrenText = formData.children === "0" ? "None" : formData.children;
      const messageText = `Hello Joshy Travels! I would like to plan a custom trip to *${destination.name}*:

*Name*: ${formData.name}
*Phone*: ${formData.phone}${formData.email ? `\n*Email*: ${formData.email}` : ""}
*Destination*: ${destination.name}
*Adults*: ${formData.adults}
*Children*: ${childrenText}
*Preferred Travel Date*: ${formData.preferredDate}${
        formData.message ? `\n*Travel Preferences / Notes*: ${formData.message}` : ""
      }`;

      const whatsappUrl = buildWhatsAppUrl(messageText);
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      setIsSubmitted(true);
    } catch (err) {
      console.error("Destination enquiry error:", err);
      setIsSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="custom-trip-enquiry"
      className="p-7 sm:p-10 rounded-2xl bg-[#0D0D0D] border border-[#FFD700]/30 shadow-2xl"
    >
      <div className="flex items-center gap-2 mb-2">
        <Compass className="w-4 h-4 text-[#FFD700]" />
        <span className="text-[11px] uppercase tracking-[0.25em] font-bold text-[#FFD700]">
          Custom Trip Enquiry
        </span>
      </div>

      <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-2">
        Enquire About {destination.name}
      </h2>
      <p className="text-xs sm:text-sm text-white/65 mb-8 max-w-2xl leading-relaxed">
        Share your preferred travel dates, party size, and travel style. Your enquiry goes directly to our travel specialists and opens in WhatsApp for instant personal coordination.
      </p>

      {isSubmitted ? (
        <div className="p-8 rounded-xl bg-black/70 border border-[#FFD700]/30 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#FFD700]/15 text-[#FFD700] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="font-heading text-xl font-bold text-white">
            Custom Enquiry Recorded
          </h3>
          <p className="text-xs sm:text-sm text-white/70 max-w-md mx-auto">
            Thank you! Your custom trip request for <span className="text-[#FFD700] font-semibold">{destination.name}</span> has been saved and opened in WhatsApp.
          </p>
          <button
            type="button"
            onClick={() => setIsSubmitted(false)}
            className="mt-2 px-5 py-2.5 rounded-lg border border-white/20 text-xs font-semibold text-white hover:border-[#FFD700] hover:text-[#FFD700] transition-colors cursor-pointer"
          >
            Send Another Enquiry
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 font-sans text-base sm:text-xs">
          {/* Selected Destination (pre-filled) */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-white/80 mb-1.5">
              Selected Destination
            </label>
            <input
              type="text"
              readOnly
              value={destination.name}
              className="w-full bg-[#141414] text-[#FFD700] text-base sm:text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-[#FFD700]/30 focus:outline-none cursor-default"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-white/90 mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#FFD700]" />
                <span>Full Name *</span>
              </label>
              <input
                type="text"
                placeholder="Your full name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={`w-full bg-[#141414] text-white text-base sm:text-xs px-3.5 py-2.5 rounded-xl border focus:outline-none ${
                  errors.name ? "border-red-500" : "border-white/15 focus:border-[#FFD700]"
                }`}
              />
              {errors.name && <p className="text-red-400 text-[10px] mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-white/90 mb-1.5 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#FFD700]" />
                <span>Phone / WhatsApp *</span>
              </label>
              <input
                type="tel"
                placeholder="+91 98451 23456"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className={`w-full bg-[#141414] text-white text-base sm:text-xs px-3.5 py-2.5 rounded-xl border focus:outline-none ${
                  errors.phone ? "border-red-500" : "border-white/15 focus:border-[#FFD700]"
                }`}
              />
              {errors.phone && <p className="text-red-400 text-[10px] mt-1">{errors.phone}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-white/90 mb-1.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#FFD700]" />
                <span>Email <span className="text-white/40 font-normal lowercase">(optional)</span></span>
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-[#141414] text-white text-base sm:text-xs px-3.5 py-2.5 rounded-xl border border-white/15 focus:border-[#FFD700] focus:outline-none"
              />
              {errors.email && <p className="text-red-400 text-[10px] mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-white/90 mb-1.5 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#FFD700]" />
                <span>Adults</span>
              </label>
              <select
                value={formData.adults}
                onChange={(e) => setFormData({ ...formData, adults: e.target.value })}
                className="w-full bg-[#141414] text-white text-base sm:text-xs px-3.5 py-2.5 rounded-xl border border-white/15 focus:border-[#FFD700] focus:outline-none cursor-pointer"
              >
                {["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "10+"].map((num) => (
                  <option key={num} value={num} className="bg-[#141414]">
                    {num} {parseInt(num) === 1 ? "Adult" : "Adults"}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-white/90 mb-1.5 flex items-center gap-1.5">
                <Baby className="w-3.5 h-3.5 text-[#FFD700]" />
                <span>Children</span>
              </label>
              <select
                value={formData.children}
                onChange={(e) => setFormData({ ...formData, children: e.target.value })}
                className="w-full bg-[#141414] text-white text-base sm:text-xs px-3.5 py-2.5 rounded-xl border border-white/15 focus:border-[#FFD700] focus:outline-none cursor-pointer"
              >
                {["0", "1", "2", "3", "4", "5", "5+"].map((num) => (
                  <option key={num} value={num} className="bg-[#141414]">
                    {num === "0" ? "None" : `${num} ${parseInt(num) === 1 ? "Child" : "Children"}`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-white/90 mb-1.5 flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-[#FFD700]" />
              <span>Preferred Travel Date *</span>
            </label>
            <input
              type="date"
              min={todayStr}
              value={formData.preferredDate}
              onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
              className={`w-full bg-[#141414] text-white px-3.5 py-2.5 rounded-xl border focus:outline-none ${
                errors.preferredDate ? "border-red-500" : "border-white/15 focus:border-[#FFD700]"
              }`}
            />
            {errors.preferredDate && (
              <p className="text-red-400 text-[10px] mt-1">{errors.preferredDate}</p>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-white/90 mb-1.5">
              Custom Trip Preferences &amp; Notes
            </label>
            <textarea
              rows={3}
              placeholder="Tell us about your ideal stay style, trip length, pace, honeymoon/family celebration, or cities you'd love to include..."
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="w-full bg-[#141414] text-white text-base sm:text-xs px-3.5 py-2.5 rounded-xl border border-white/15 focus:border-[#FFD700] focus:outline-none resize-none leading-relaxed"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-lg bg-[#FFD700] hover:bg-white text-black font-bold uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(255,215,0,0.25)] disabled:opacity-50 cursor-pointer text-xs"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-black" />
                <span>Recording &amp; Connecting...</span>
              </>
            ) : (
              <>
                <MessageCircle className="w-4 h-4 text-black" />
                <span>Plan Custom Trip on WhatsApp</span>
              </>
            )}
          </button>
        </form>
      )}
    </section>
  );
}
