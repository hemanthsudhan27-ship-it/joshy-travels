export default function DestinationsHero() {
  return (
    <section className="pt-28 sm:pt-32 pb-6 bg-black text-white">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="h-px w-6 bg-gold" />
              <span className="text-[10px] uppercase tracking-[0.25em] text-gold font-semibold">
                Curated Destination Guides
              </span>
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
              Explore Destinations
            </h1>
          </div>
          <p className="text-sm text-white/50 font-body max-w-sm sm:text-right pb-0.5">
            Malaysia, Thailand, Bali, Nepal, Kashmir, Leh Ladakh &amp; Goa — custom-tailored around your dates.
          </p>
        </div>
        <div className="mt-6 h-px w-full bg-white/10" />
      </div>
    </section>
  );
}
