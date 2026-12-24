"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";

export interface SimpleFaqItem {
  id?: string;
  question: string;
  answer: string;
}

const DEFAULT_FAQS: SimpleFaqItem[] = [
  {
    id: "default-1",
    question: "How does Joshy Travels customize private itineraries?",
    answer:
      "Every custom trip begins with a 1-on-1 consultation where we learn your travel pace, preferred hotel categories, dining preferences, and highlights. We then curate a personalized day-by-day itinerary with verified local partners and comfortable transfers.",
  },
];

interface ContactFAQProps {
  faqs?: SimpleFaqItem[];
  eyebrow?: string;
  headingPrefix?: string;
  headingAccent?: string;
  subtitle?: string;
}

export default function ContactFAQ({
  faqs = DEFAULT_FAQS,
  eyebrow = "Common Inquiries",
  headingPrefix = "Frequently Asked",
  headingAccent = "Questions",
  subtitle = "Everything you need to know about planning, booking, and traveling with Joshy Tours & Travels LLP.",
}: ContactFAQProps) {
  const items = faqs.length > 0 ? faqs : DEFAULT_FAQS;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="py-20 sm:py-28 bg-black text-white border-t border-white/10">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="max-w-2xl mb-14">
          <div className="flex items-center gap-3 mb-4">
            <span className="h-px w-8 bg-gold" />
            <span className="text-xs uppercase tracking-[0.25em] text-gold font-medium">
              {eyebrow}
            </span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
            {headingPrefix}{" "}
            <span className="text-gold font-serif italic font-normal">
              {headingAccent}
            </span>
          </h2>
          <p className="mt-4 text-white/60 text-sm sm:text-base font-light">
            {subtitle}
          </p>
        </div>

        <div className="divide-y divide-white/10 border-y border-white/10">
          {items.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={faq.id || index} className="transition-colors duration-200">
                <button
                  type="button"
                  onClick={() => toggleFAQ(index)}
                  className="w-full py-7 flex items-center justify-between text-left group gap-6 cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="font-heading text-lg sm:text-xl font-medium text-white group-hover:text-gold transition-colors">
                    {faq.question}
                  </span>
                  <div
                    className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-all duration-300 ${
                      isOpen
                        ? "border-gold bg-gold text-black rotate-180"
                        : "border-white/20 text-white/60 group-hover:border-gold group-hover:text-gold"
                    }`}
                  >
                    {isOpen ? (
                      <Minus className="w-4 h-4" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="pb-8 pr-12 text-sm sm:text-base text-white/70 leading-relaxed font-light animate-fadeIn">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
