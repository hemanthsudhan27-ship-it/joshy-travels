import { ArrowRight } from "lucide-react";
import servicesJson from "@/data/services.json";

export default function ServicesList() {
  const servicesList = servicesJson.services;

  const whatsappUrl = (title: string) => {
    const msg = encodeURIComponent(
      `Hello Joshy Travels, I would like to enquire about your ${title} service.`
    );
    return `https://wa.me/917907318843?text=${msg}`;
  };

  return (
    <section className="relative z-10 bg-black py-20 sm:py-28">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="mb-14 sm:mb-20 max-w-2xl">
          <span className="text-[11px] sm:text-[12px] tracking-[0.25em] uppercase font-semibold text-white/60 block mb-3">
            PORTFOLIO OF SERVICES
          </span>
          <h2 className="font-display font-bold text-3xl sm:text-4xl md:text-5xl text-white tracking-tight leading-tight">
            Everything You Need.
            <br />
            <span className="text-gold font-editorial italic font-normal">
              One Travel Partner.
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-l border-white/10">
          {servicesList.map((service) => (
            <a
              key={service.id}
              href={whatsappUrl(service.title)}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative p-7 sm:p-8 border-b border-r border-white/10 transition-all duration-300 hover:bg-white/[0.02] flex flex-col justify-between min-h-[220px]"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="font-display text-xs font-semibold tracking-widest text-white/40 group-hover:text-gold transition-colors duration-200">
                  {service.number}
                </span>
                <span className="text-[10px] uppercase tracking-[0.18em] font-medium text-white/45">
                  {service.category}
                </span>
              </div>

              <div className="flex items-end justify-between gap-4 pt-4">
                <h3 className="font-display font-bold text-lg sm:text-xl text-white group-hover:text-gold transition-colors duration-200 tracking-tight leading-snug">
                  {service.title}
                </h3>

                <div className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-white/60 group-hover:border-gold group-hover:bg-gold group-hover:text-black transition-all duration-300 shrink-0 mb-1">
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
