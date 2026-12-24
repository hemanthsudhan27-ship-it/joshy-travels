"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Loader2,
  Upload,
  CheckCircle2,
  AlertCircle,
  Eye,
  Star,
  Clock,
  Search,
} from "lucide-react";
import SeoSnippetPreview from "@/components/admin/SeoSnippetPreview";
import type { PackageCategory, PackagePriceType, TourPackage } from "@/types/seo";

const CATEGORIES: PackageCategory[] = [
  "Family",
  "Honeymoon",
  "Weekend",
  "Group",
  "Student",
  "Corporate",
  "Domestic",
  "International",
];

export default function PackagesTab() {
  const [packages, setPackages] = useState<TourPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<TourPackage | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCat, setFilterCat] = useState<string>("all");
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const fetchPackages = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/packages");
      const json = await res.json();
      if (json.items) setPackages(json.items);
    } catch {
      setStatus({ type: "error", text: "Failed to load tour packages" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/packages")
      .then((res) => res.json())
      .then((json) => {
        if (active && json.items) setPackages(json.items);
      })
      .catch(() => {
        if (active) {
          setStatus({ type: "error", text: "Failed to load tour packages" });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleStartCreate = () => {
    const now = new Date().toISOString();
    setIsNew(true);
    setEditing({
      id: `pkg-${Date.now()}`,
      slug: "",
      name: "",
      destinationSlug: "kerala",
      departureCity: "Kozhikode (Calicut)",
      category: "Family",
      durationDays: 5,
      durationNights: 4,
      durationLabel: "4 Nights / 5 Days",
      priceType: "on_request",
      description: "",
      highlights: [],
      itinerary: [{ day: 1, title: "", description: "" }],
      inclusions: [],
      exclusions: [],
      pickupAndDrop:
        "Pickup & drop arranged from Kozhikode (Calicut), Thamarassery, Calicut Airport (CCJ), or Cochin.",
      accommodationSummary: "",
      heroImage: "/images/packages/bali-hd.jpg",
      imageAlt: "",
      galleryImages: [],
      faqs: [],
      relatedPackageSlugs: [],
      seo: { noIndex: false, noFollow: false },
      featured: false,
      published: false,
      createdAt: now,
      updatedAt: now,
    });
    setStatus(null);
  };

  const handleStartEdit = (pkg: TourPackage) => {
    setIsNew(false);
    setEditing(JSON.parse(JSON.stringify(pkg)));
    setStatus(null);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "packages");
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");
      setEditing({ ...editing, heroImage: json.url });
    } catch (err) {
      setStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Image upload failed",
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setStatus(null);

    try {
      const res = await fetch("/api/admin/packages", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save tour package");

      setStatus({
        type: "success",
        text: `Package "${json.item?.name || editing.name}" saved${
          json.createdRedirect ? " with automatic 308 slug redirect" : ""
        }.`,
      });
      setEditing(null);
      await fetchPackages();
    } catch (err) {
      setStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save package",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete package "${name}"?`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/packages?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Delete failed");
      setStatus({ type: "success", text: `Deleted package "${name}".` });
      await fetchPackages();
    } catch (err) {
      setStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Delete failed",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = packages.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesQ =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q) ||
      p.destinationSlug.toLowerCase().includes(q);
    const matchesCat = filterCat === "all" || p.category === filterCat;
    return matchesQ && matchesCat;
  });

  if (editing) {
    return (
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 className="font-heading text-2xl font-bold text-white">
              {isNew ? "Create Tour Package" : `Edit Package: ${editing.name}`}
            </h2>
            <p className="text-xs text-white/50">
              Slug: /packages/{editing.slug || "auto-generated"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {!isNew && editing.slug && (
              <Link
                href={`/admin/preview/packages/${editing.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gold/40 text-gold text-xs font-semibold hover:bg-gold hover:text-black transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview Page</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/15 text-white/80 text-xs hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[40px] inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gold text-black font-bold text-xs hover:bg-white transition-colors cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>{saving ? "Saving..." : "Save Package"}</span>
            </button>
          </div>
        </div>

        {status && (
          <div
            className={`p-4 rounded-xl border text-xs flex items-center gap-2 ${
              status.type === "error"
                ? "bg-red-950/30 border-red-500/40 text-red-200"
                : "bg-emerald-950/30 border-emerald-500/40 text-emerald-200"
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{status.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 bg-zinc-950 border border-white/10 rounded-2xl p-6">
          <div className="lg:col-span-2">
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Package Name *
            </label>
            <input
              type="text"
              required
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              URL Slug
            </label>
            <input
              type="text"
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              placeholder="auto-generated-from-name"
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Destination Slug
            </label>
            <input
              type="text"
              value={editing.destinationSlug}
              onChange={(e) =>
                setEditing({ ...editing, destinationSlug: e.target.value })
              }
              placeholder="kerala"
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Category
            </label>
            <select
              value={editing.category}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  category: e.target.value as PackageCategory,
                })
              }
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Departure City
            </label>
            <input
              type="text"
              value={editing.departureCity}
              onChange={(e) =>
                setEditing({ ...editing, departureCity: e.target.value })
              }
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Duration Days / Nights
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={1}
                value={editing.durationDays}
                onChange={(e) => {
                  const days = Math.max(1, Number(e.target.value) || 1);
                  setEditing({
                    ...editing,
                    durationDays: days,
                    durationLabel: `${editing.durationNights} Nights / ${days} Days`,
                  });
                }}
                placeholder="Days"
                className="w-full bg-black border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                min={0}
                value={editing.durationNights}
                onChange={(e) => {
                  const nights = Math.max(0, Number(e.target.value) || 0);
                  setEditing({
                    ...editing,
                    durationNights: nights,
                    durationLabel: `${nights} Nights / ${editing.durationDays} Days`,
                  });
                }}
                placeholder="Nights"
                className="w-full bg-black border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Pricing Display
            </label>
            <select
              value={editing.priceType}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  priceType: e.target.value as PackagePriceType,
                })
              }
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
            >
              <option value="on_request">Custom Quote (On Request)</option>
              <option value="starting_from">Starting From (Verified Price)</option>
              <option value="fixed">Fixed Price (Verified Price)</option>
            </select>
          </div>

          {editing.priceType !== "on_request" && (
            <div>
              <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
                Verified Price ({editing.currency || "INR"})
              </label>
              <input
                type="number"
                min={0}
                value={editing.price || ""}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    price: Number(e.target.value) || undefined,
                  })
                }
                className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          )}

          <div className="md:col-span-2 lg:col-span-3">
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Package Overview Description *
            </label>
            <textarea
              rows={3}
              required
              value={editing.description}
              onChange={(e) =>
                setEditing({ ...editing, description: e.target.value })
              }
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Hero Image URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={editing.heroImage}
                onChange={(e) =>
                  setEditing({ ...editing, heroImage: e.target.value })
                }
                className="flex-1 bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
              <label className="min-h-[42px] px-4 rounded-xl border border-gold/40 text-gold text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-gold hover:text-black transition-colors">
                {uploadingImage ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </label>
            </div>
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Hero Image Alt Text
            </label>
            <input
              type="text"
              value={editing.imageAlt}
              onChange={(e) =>
                setEditing({ ...editing, imageAlt: e.target.value })
              }
              placeholder="Descriptive photo alt text"
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Pickup &amp; Drop Info
            </label>
            <input
              type="text"
              value={editing.pickupAndDrop}
              onChange={(e) =>
                setEditing({ ...editing, pickupAndDrop: e.target.value })
              }
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Accommodation Summary
            </label>
            <input
              type="text"
              value={editing.accommodationSummary}
              onChange={(e) =>
                setEditing({ ...editing, accommodationSummary: e.target.value })
              }
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
                Highlights (One per line)
              </label>
              <textarea
                rows={4}
                value={editing.highlights.join("\n")}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    highlights: e.target.value.split("\n"),
                  })
                }
                className="w-full bg-black border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
                Inclusions (One per line)
              </label>
              <textarea
                rows={4}
                value={editing.inclusions.join("\n")}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    inclusions: e.target.value.split("\n"),
                  })
                }
                className="w-full bg-black border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
                Exclusions (One per line)
              </label>
              <textarea
                rows={4}
                value={editing.exclusions.join("\n")}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    exclusions: e.target.value.split("\n"),
                  })
                }
                className="w-full bg-black border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          {/* Day-by-Day Itinerary */}
          <div className="lg:col-span-3 space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-gold">
                Day-by-Day Itinerary ({editing.itinerary.length} days)
              </span>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    itinerary: [
                      ...editing.itinerary,
                      {
                        day: editing.itinerary.length + 1,
                        title: "",
                        description: "",
                      },
                    ],
                  })
                }
                className="px-3 py-1.5 rounded-lg border border-gold/40 text-gold text-xs font-semibold hover:bg-gold hover:text-black cursor-pointer"
              >
                + Add Day
              </button>
            </div>
            {editing.itinerary.map((step, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 p-3 rounded-xl bg-black/60 border border-white/10"
              >
                <input
                  type="text"
                  value={step.title}
                  onChange={(e) => {
                    const next = [...editing.itinerary];
                    next[idx] = { ...step, title: e.target.value };
                    setEditing({ ...editing, itinerary: next });
                  }}
                  placeholder={`Day ${idx + 1} Title`}
                  className="md:col-span-4 bg-black border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={step.description}
                  onChange={(e) => {
                    const next = [...editing.itinerary];
                    next[idx] = { ...step, description: e.target.value };
                    setEditing({ ...editing, itinerary: next });
                  }}
                  placeholder={`Day ${idx + 1} Activities & Route`}
                  className="md:col-span-7 bg-black border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      itinerary: editing.itinerary
                        .filter((_, i) => i !== idx)
                        .map((item, i) => ({ ...item, day: i + 1 })),
                    })
                  }
                  className="md:col-span-1 text-red-400 hover:text-red-300 text-xs cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="lg:col-span-3 flex flex-wrap items-center gap-6 pt-2 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.published}
                onChange={(e) =>
                  setEditing({ ...editing, published: e.target.checked })
                }
                className="accent-[#FFD700] w-4 h-4"
              />
              <span className="font-semibold text-white">
                Published on Public Website &amp; Sitemap
              </span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.featured}
                onChange={(e) =>
                  setEditing({ ...editing, featured: e.target.checked })
                }
                className="accent-[#FFD700] w-4 h-4"
              />
              <span className="font-semibold text-white">Featured Package</span>
            </label>
          </div>
        </div>

        <SeoSnippetPreview
          seo={editing.seo || {}}
          onChange={(nextSeo) => setEditing({ ...editing, seo: nextSeo })}
          fallbackTitle={`${editing.name || "Tour Package"} | Joshy Travels`}
          fallbackDescription={
            editing.description ||
            "Custom-tailored tour package by Joshy Tours & Travels LLP in Kozhikode (Calicut)."
          }
          urlPath={`/packages/${editing.slug || "new-package"}`}
        />
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-white">
            Tour Packages CMS
          </h2>
          <p className="text-xs text-white/60">
            Create, edit, publish, and configure SEO for Kerala and international tour packages (`/packages/[slug]`).
          </p>
        </div>

        <button
          type="button"
          onClick={handleStartCreate}
          className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold text-black font-bold text-xs hover:bg-white transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Tour Package</span>
        </button>
      </div>

      {status && (
        <div
          className={`p-4 rounded-xl border text-xs flex items-center gap-2 ${
            status.type === "error"
              ? "bg-red-950/30 border-red-500/40 text-red-200"
              : "bg-emerald-950/30 border-emerald-500/40 text-emerald-200"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{status.text}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search packages by title, slug, or destination..."
            className="w-full bg-zinc-950 border border-white/15 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:border-gold focus:outline-none"
          />
        </div>
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="bg-zinc-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white"
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-6 h-6 text-gold animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((pkg) => (
            <div
              key={pkg.id}
              className="rounded-2xl bg-zinc-950 border border-white/10 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/9] bg-black">
                  <Image
                    src={pkg.heroImage || "/images/packages/bali-hd.jpg"}
                    alt={pkg.imageAlt || pkg.name}
                    fill
                    sizes="400px"
                    className="object-cover opacity-80"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span
                      className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                        pkg.published
                          ? "bg-emerald-500/90 text-black"
                          : "bg-amber-500/90 text-black"
                      }`}
                    >
                      {pkg.published ? "Published" : "Draft"}
                    </span>
                    {pkg.featured && (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-gold text-black inline-flex items-center gap-1">
                        <Star className="w-3 h-3" />
                        Featured
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-gold font-semibold uppercase tracking-wider">
                    <span>{pkg.category}</span>
                    <span className="inline-flex items-center gap-1 text-white/60">
                      <Clock className="w-3 h-3" />
                      {pkg.durationLabel}
                    </span>
                  </div>
                  <h3 className="font-heading text-base font-bold text-white leading-snug">
                    {pkg.name}
                  </h3>
                  <p className="text-xs text-white/55 font-mono truncate">
                    /packages/{pkg.slug}
                  </p>
                </div>
              </div>

              <div className="px-5 py-3 border-t border-white/10 flex items-center justify-between gap-2">
                <Link
                  href={`/admin/preview/packages/${pkg.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-white/75 hover:text-gold inline-flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </Link>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStartEdit(pkg)}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white/5 hover:bg-gold hover:text-black text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === pkg.id}
                    onClick={() => handleDelete(pkg.id, pkg.name)}
                    className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-red-950/30 hover:bg-red-600 text-red-300 hover:text-white text-xs cursor-pointer disabled:opacity-50"
                    aria-label={`Delete ${pkg.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
