"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { galleryData, GalleryItem } from "@/data/galleryData";
import GalleryLightbox from "./GalleryLightbox";

const CATEGORIES = [
  { key: "all", label: "All Moments" },
  { key: "europe", label: "Alps & Europe" },
  { key: "oceans", label: "Oceans & Coastal" },
  { key: "middle-east", label: "Middle East" },
  { key: "stays", label: "Luxury Stays" },
];

export default function GalleryGrid() {
  const [items, setItems] = useState<GalleryItem[]>(galleryData);
  const [activeCategory, setActiveCategory] = useState("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    async function loadFresh() {
      try {
        const res = await fetch("/api/admin/gallery");
        if (res.ok) {
          const json = await res.json();
          if (json.items && Array.isArray(json.items) && json.items.length > 0) {
            setItems(json.items);
          }
        }
      } catch {
        // Fallback to static galleryData
      }
    }
    loadFresh();
  }, []);

  const filteredItems =
    activeCategory === "all"
      ? items
      : items.filter((item) => item.category === activeCategory);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  return (
    <section className="pt-8 pb-16 sm:pt-10 sm:pb-24 bg-black text-white">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12">
        {/* Category Filters Bar */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-10 sm:mb-12">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setActiveCategory(cat.key)}
                className={`min-h-[44px] px-4 py-2.5 inline-flex items-center rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                  isActive
                    ? "bg-gold text-black shadow-lg shadow-gold/20"
                    : "bg-white/[0.05] text-white/70 border border-white/10 hover:border-gold/40 hover:text-white"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Pinterest-style Masonry Grid (pure visual cards, zero image text) */}
        <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 sm:gap-5">
          {filteredItems.map((item: GalleryItem, idx: number) => {
            const aspectClass =
              item.aspect === "tall"
                ? "aspect-[3/4]"
                : item.aspect === "wide"
                ? "aspect-[16/10]"
                : "aspect-square";

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openLightbox(idx)}
                aria-label={item.title || "View photograph"}
                className={`group relative block w-full mb-4 sm:mb-5 break-inside-avoid rounded-2xl overflow-hidden bg-zinc-950 border border-white/10 hover:border-gold/50 shadow-xl transition-all duration-300 cursor-zoom-in ${aspectClass}`}
              >
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      <GalleryLightbox
        items={filteredItems}
        currentIndex={lightboxIndex}
        onClose={closeLightbox}
        onNavigate={(newIndex) => setLightboxIndex(newIndex)}
      />
    </section>
  );
}
