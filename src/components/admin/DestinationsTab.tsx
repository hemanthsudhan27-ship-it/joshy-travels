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
  MapPin,
  Star,
  Eye,
  ExternalLink,
} from "lucide-react";
import SeoSnippetPreview from "@/components/admin/SeoSnippetPreview";
import {
  DEFAULT_WHY_TRAVEL_WITH_US,
  type DestinationGuide,
  type DestinationCategory,
} from "@/data/destinationsData";

const CATEGORY_MAP: Record<DestinationCategory, string> = {
  international: "International Tours",
  domestic: "Domestic India Tours",
};

export default function DestinationsTab() {
  const [destinations, setDestinations] = useState<DestinationGuide[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingDest, setEditingDest] = useState<DestinationGuide | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [newHighlight, setNewHighlight] = useState("");
  const [newGalleryUrl, setNewGalleryUrl] = useState("");

  const fetchDestinations = async () => {
    try {
      const res = await fetch("/api/admin/destinations");
      const json = await res.json();
      if (json.items) setDestinations(json.items);
    } catch {
      setStatus({ type: "error", text: "Failed to load destinations" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/destinations")
      .then((res) => res.json())
      .then((json) => {
        if (active && json.items) setDestinations(json.items);
      })
      .catch(() => {
        if (active) setStatus({ type: "error", text: "Failed to load destinations" });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleStartCreate = () => {
    setIsNew(true);
    setEditingDest({
      id: `dest-${Date.now()}`,
      slug: "",
      name: "",
      countryOrRegion: "",
      duration: "3 Nights / 4 Days",
      tagline: "",
      category: "international",
      categoryLabel: "International Tours",
      coverImage: "/images/destinations/malaysia.jpg",
      galleryImages: [],
      introSummary: "",
      overviewParagraphs: [""],
      whyVisitIntro: "",
      highlights: [],
      bestTimeToVisit: "",
      whyTravelWithUs: DEFAULT_WHY_TRAVEL_WITH_US,
      featured: false,
      published: true,
    });
    setStatus(null);
  };

  const handleStartEdit = (dest: DestinationGuide) => {
    setIsNew(false);
    setEditingDest(JSON.parse(JSON.stringify(dest)));
    setStatus(null);
  };

  const handleSaveDestination = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDest) return;

    const cleanSlug =
      editingDest.slug ||
      editingDest.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const payload: DestinationGuide = {
      ...editingDest,
      slug: cleanSlug,
      categoryLabel: CATEGORY_MAP[editingDest.category] || editingDest.categoryLabel,
      overviewParagraphs: editingDest.overviewParagraphs
        .map((p) => p.trim())
        .filter(Boolean),
      highlights: editingDest.highlights.map((h) => h.trim()).filter(Boolean),
      whyTravelWithUs:
        editingDest.whyTravelWithUs.trim() || DEFAULT_WHY_TRAVEL_WITH_US,
    };

    setSaving(true);
    setStatus(null);

    try {
      const res = await fetch("/api/admin/destinations", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save destination");

      setStatus({
        type: "success",
        text: isNew
          ? `"${payload.name}" added and committed to GitHub.`
          : `"${payload.name}" updated and committed to GitHub.`,
      });
      setEditingDest(null);
      await fetchDestinations();
    } catch (err) {
      setStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save destination",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (
      !confirm(
        `Delete "${name}"? This removes the destination guide from the website and commits to GitHub.`
      )
    ) {
      return;
    }

    setDeletingId(id);
    setStatus(null);
    try {
      const res = await fetch(`/api/admin/destinations?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete destination");
      setStatus({ type: "success", text: `"${name}" deleted.` });
      await fetchDestinations();
    } catch (err) {
      setStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Delete failed",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleCoverUpload = (file: File) => {
    if (!editingDest) return;

    // Instant local preview using FileReader
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const base64 = ev.target?.result as string;
      if (base64) {
        setEditingDest((prev) =>
          prev ? { ...prev, coverImage: base64 } : null
        );
      }

      setUploadingImage(true);
      try {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", "public/images/packages");

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (res.ok && data.publicUrl) {
          setEditingDest((prev) =>
            prev ? { ...prev, coverImage: data.publicUrl } : null
          );
          setStatus({ type: "success", text: "Cover photo uploaded to repository." });
        }
      } catch {
        // Keep base64 preview on fallback
      } finally {
        setUploadingImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleToggleQuickFlag = async (
    dest: DestinationGuide,
    field: "featured" | "published"
  ) => {
    const updated = { ...dest, [field]: !dest[field] };
    setDestinations((prev) =>
      prev.map((d) => (d.id === dest.id ? updated : d))
    );
    try {
      const res = await fetch("/api/admin/destinations", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (!res.ok) throw new Error("Failed to update flag");
      setStatus({
        type: "success",
        text: `Updated "${dest.name}" ${field} status.`,
      });
    } catch {
      await fetchDestinations();
      setStatus({ type: "error", text: `Failed to update ${field} flag.` });
    }
  };

  const addHighlight = () => {
    if (!editingDest || !newHighlight.trim()) return;
    setEditingDest({
      ...editingDest,
      highlights: [...editingDest.highlights, newHighlight.trim()],
    });
    setNewHighlight("");
  };

  const removeHighlight = (idx: number) => {
    if (!editingDest) return;
    setEditingDest({
      ...editingDest,
      highlights: editingDest.highlights.filter((_, i) => i !== idx),
    });
  };

  const addGalleryUrl = () => {
    if (!editingDest || !newGalleryUrl.trim()) return;
    const existing = editingDest.galleryImages || [];
    setEditingDest({
      ...editingDest,
      galleryImages: [...existing, newGalleryUrl.trim()],
    });
    setNewGalleryUrl("");
  };

  const removeGalleryUrl = (idx: number) => {
    if (!editingDest) return;
    setEditingDest({
      ...editingDest,
      galleryImages: (editingDest.galleryImages || []).filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white">
            Destination Guides &amp; Articles
          </h2>
          <p className="text-xs sm:text-sm text-white/60 mt-1">
            Manage editorial destination guides, &ldquo;Why Visit&rdquo; highlights, &ldquo;Why Travel With Us&rdquo; stories, and homepage featuring.
          </p>
        </div>

        <button
          type="button"
          onClick={handleStartCreate}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-gold text-black font-semibold text-xs sm:text-sm hover:bg-white transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Destination</span>
        </button>
      </div>

      {/* Status Alert */}
      {status && (
        <div
          className={`p-4 rounded-xl border flex items-center gap-3 text-xs sm:text-sm ${
            status.type === "success"
              ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-200"
              : "bg-red-950/40 border-red-500/30 text-red-200"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          )}
          <span>{status.text}</span>
        </div>
      )}

      {/* Destinations Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-white/50 text-sm">
          <Loader2 className="w-5 h-5 animate-spin mr-2 text-gold" />
          Loading destination guides...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {destinations.map((dest) => (
            <div
              key={dest.id}
              className="rounded-2xl bg-zinc-950 border border-white/10 p-5 flex flex-col justify-between hover:border-gold/40 transition-colors"
            >
              <div>
                <div className="relative aspect-[16/10] rounded-xl overflow-hidden mb-4 border border-white/10 bg-black">
                  <Image
                    src={dest.coverImage || "/images/packages/switzerland-hd.jpg"}
                    alt={dest.name}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[10px] uppercase tracking-wider text-gold font-semibold">
                    {dest.categoryLabel}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleQuickFlag(dest, "featured")}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border cursor-pointer transition-colors ${
                        dest.featured
                          ? "bg-gold/15 border-gold/40 text-gold"
                          : "bg-white/5 border-white/10 text-white/40 hover:text-white"
                      }`}
                      title="Toggle homepage featured"
                    >
                      <Star className="w-2.5 h-2.5" />
                      <span>Featured</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleQuickFlag(dest, "published")}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border cursor-pointer transition-colors ${
                        dest.published !== false
                          ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                          : "bg-zinc-800 border-zinc-700 text-zinc-400"
                      }`}
                      title="Toggle visibility"
                    >
                      <Eye className="w-2.5 h-2.5" />
                      <span>{dest.published !== false ? "Published" : "Draft"}</span>
                    </button>
                  </div>
                </div>

                <h3 className="font-heading text-lg font-bold text-white mb-1">
                  {dest.name}
                </h3>
                <div className="flex items-center gap-1 text-xs text-white/50 mb-3">
                  <MapPin className="w-3 h-3 text-gold shrink-0" />
                  <span className="truncate">{dest.countryOrRegion}</span>
                </div>
                <p className="text-xs text-white/60 line-clamp-2 font-light mb-4">
                  {dest.tagline}
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                <Link
                  href={`/admin/preview/destinations/${dest.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-white/60 hover:text-gold font-mono truncate inline-flex items-center gap-1"
                >
                  <ExternalLink className="w-3 h-3 shrink-0" />
                  <span className="truncate">/destinations/{dest.slug}</span>
                </Link>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStartEdit(dest)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/20 text-white text-xs hover:border-gold hover:text-gold transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === dest.id}
                    onClick={() => handleDelete(dest.id, dest.name)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-950/30 border border-red-500/30 text-red-200 text-xs hover:bg-red-900/50 transition-colors cursor-pointer"
                  >
                    {deletingId === dest.id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Trash2 className="w-3 h-3" />
                    )}
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Editor Modal */}
      {editingDest && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-4xl max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-2xl bg-zinc-950 border border-gold/40 p-5 sm:p-8 text-white shadow-2xl relative my-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-white/10">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-gold font-semibold block">
                  {isNew ? "New Destination Article" : "Edit Destination Article"}
                </span>
                <h3 className="font-heading text-xl sm:text-2xl font-bold text-white">
                  {editingDest.name || "Untitled Destination"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingDest(null)}
                aria-label="Close destination modal"
                className="w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-white/5 border border-white/15 flex items-center justify-center text-white/70 hover:text-white hover:border-gold transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDestination} className="space-y-6">
              {/* Row 1: Name, Slug, Region */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/70 mb-1.5 font-medium">
                    Destination Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingDest.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      setEditingDest({
                        ...editingDest,
                        name,
                        slug: isNew
                          ? name
                              .toLowerCase()
                              .replace(/[^a-z0-9]+/g, "-")
                              .replace(/(^-|-$)/g, "")
                          : editingDest.slug,
                      });
                    }}
                    placeholder="e.g. Switzerland"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/15 text-white text-base sm:text-sm focus:outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/70 mb-1.5 font-medium">
                    URL Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingDest.slug}
                    onChange={(e) =>
                      setEditingDest({ ...editingDest, slug: e.target.value })
                    }
                    placeholder="malaysia"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/15 text-white text-xs sm:text-sm font-mono focus:outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/70 mb-1.5 font-medium">
                    Country / Region *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingDest.countryOrRegion}
                    onChange={(e) =>
                      setEditingDest({
                        ...editingDest,
                        countryOrRegion: e.target.value,
                      })
                    }
                    placeholder="e.g. Kuala Lumpur, Langkawi & Genting Highlands, Malaysia"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/15 text-white text-base sm:text-sm focus:outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/70 mb-1.5 font-medium">
                    Category *
                  </label>
                  <select
                    value={editingDest.category}
                    onChange={(e) => {
                      const cat = e.target.value as DestinationCategory;
                      setEditingDest({
                        ...editingDest,
                        category: cat,
                        categoryLabel: CATEGORY_MAP[cat],
                      });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-900 border border-white/15 text-white text-base sm:text-sm focus:outline-none focus:border-gold"
                  >
                    <option value="international">International Tours</option>
                    <option value="domestic">Domestic India Tours</option>
                  </select>
                </div>
              </div>

              {/* Suggested Duration, Tagline & Best Time */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/70 mb-1.5 font-medium">
                    Suggested Duration (Optional)
                  </label>
                  <input
                    type="text"
                    value={editingDest.duration || ""}
                    onChange={(e) =>
                      setEditingDest({ ...editingDest, duration: e.target.value })
                    }
                    placeholder="e.g. 3 Nights / 4 Days"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/15 text-white text-base sm:text-sm focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/70 mb-1.5 font-medium">
                    Short Tagline (Listing Card Teaser) *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingDest.tagline}
                    onChange={(e) =>
                      setEditingDest({ ...editingDest, tagline: e.target.value })
                    }
                    placeholder="Glacier valleys, scenic alpine rail, and lakeside retreats..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/15 text-white text-base sm:text-sm focus:outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/70 mb-1.5 font-medium">
                    Best Time to Visit (Optional)
                  </label>
                  <input
                    type="text"
                    value={editingDest.bestTimeToVisit || ""}
                    onChange={(e) =>
                      setEditingDest({
                        ...editingDest,
                        bestTimeToVisit: e.target.value,
                      })
                    }
                    placeholder="e.g. May to October or December to April"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/15 text-white text-base sm:text-sm focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              {/* Cover Image Upload */}
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10">
                <label className="block text-[11px] uppercase tracking-wider text-white/70 mb-2 font-medium">
                  Cover Image
                </label>
                <div className="flex flex-col sm:flex-row gap-4 items-center">
                  <div className="relative w-32 h-20 rounded-lg overflow-hidden border border-white/15 bg-black shrink-0">
                    <Image
                      src={
                        editingDest.coverImage ||
                        "/images/packages/switzerland-hd.jpg"
                      }
                      alt="Cover Preview"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 w-full space-y-2">
                    <input
                      type="text"
                      value={editingDest.coverImage}
                      onChange={(e) =>
                        setEditingDest({
                          ...editingDest,
                          coverImage: e.target.value,
                        })
                      }
                      placeholder="/images/packages/..."
                      className="w-full px-3.5 py-2 rounded-lg bg-white/[0.04] border border-white/15 text-white text-xs font-mono focus:outline-none focus:border-gold"
                    />
                    <input
                      type="text"
                      value={editingDest.imageAlt || ""}
                      onChange={(e) =>
                        setEditingDest({
                          ...editingDest,
                          imageAlt: e.target.value,
                        })
                      }
                      placeholder="Cover image descriptive alt text (SEO)"
                      className="w-full px-3.5 py-2 rounded-lg bg-white/[0.04] border border-white/15 text-white text-xs focus:outline-none focus:border-gold"
                    />
                    <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white cursor-pointer transition-colors">
                      {uploadingImage ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-gold" />
                      ) : (
                        <Upload className="w-3.5 h-3.5 text-gold" />
                      )}
                      <span>
                        {uploadingImage ? "Uploading..." : "Upload Cover Photo"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleCoverUpload(file);
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Optional Gallery Images */}
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-3">
                <label className="block text-[11px] uppercase tracking-wider text-white/70 font-medium">
                  Optional Article Gallery Image URLs
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newGalleryUrl}
                    onChange={(e) => setNewGalleryUrl(e.target.value)}
                    placeholder="/images/about/villa-hd.jpg"
                    className="flex-1 px-3 py-2 rounded-lg bg-white/[0.04] border border-white/15 text-white text-xs font-mono focus:outline-none focus:border-gold"
                  />
                  <button
                    type="button"
                    onClick={addGalleryUrl}
                    className="px-4 py-2 rounded-lg bg-gold text-black text-xs font-bold cursor-pointer"
                  >
                    Add
                  </button>
                </div>
                {(editingDest.galleryImages || []).length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {(editingDest.galleryImages || []).map((url, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 px-3 py-1 rounded bg-white/5 border border-white/10 text-[11px] font-mono text-white/80"
                      >
                        <span className="truncate max-w-[240px]">{url}</span>
                        <button
                          type="button"
                          onClick={() => removeGalleryUrl(idx)}
                          className="text-red-400 hover:text-red-300 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Intro Summary & About Overview */}
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/70 mb-1.5 font-medium">
                    Hero Intro Summary *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingDest.introSummary}
                    onChange={(e) =>
                      setEditingDest({
                        ...editingDest,
                        introSummary: e.target.value,
                      })
                    }
                    placeholder="Editorial one-sentence intro shown in the Hero banner"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/15 text-white text-base sm:text-sm focus:outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/70 mb-1.5 font-medium">
                    About the Place (Separate paragraphs with blank lines) *
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={editingDest.overviewParagraphs.join("\n\n")}
                    onChange={(e) =>
                      setEditingDest({
                        ...editingDest,
                        overviewParagraphs: e.target.value.split(/\n\s*\n/),
                      })
                    }
                    placeholder="Write rich, multi-paragraph destination overview..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/15 text-white text-base sm:text-sm focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              {/* Why Visit [Place] Highlights */}
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-3">
                <label className="block text-[11px] uppercase tracking-wider text-gold font-semibold">
                  Why Visit {editingDest.name || "This Place"}?
                </label>

                <input
                  type="text"
                  value={editingDest.whyVisitIntro || ""}
                  onChange={(e) =>
                    setEditingDest({
                      ...editingDest,
                      whyVisitIntro: e.target.value,
                    })
                  }
                  placeholder="Optional intro line before the highlights list..."
                  className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/15 text-white text-xs focus:outline-none focus:border-gold"
                />

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newHighlight}
                    onChange={(e) => setNewHighlight(e.target.value)}
                    placeholder="Add a key highlight or experience..."
                    className="flex-1 px-3 py-2 rounded-lg bg-white/[0.04] border border-white/15 text-white text-xs focus:outline-none focus:border-gold"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addHighlight();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={addHighlight}
                    className="px-4 py-2 rounded-lg bg-gold text-black text-xs font-bold cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                <div className="space-y-2">
                  {editingDest.highlights.map((h, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs"
                    >
                      <span>{h}</span>
                      <button
                        type="button"
                        onClick={() => removeHighlight(i)}
                        className="text-red-400 hover:text-red-300 cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Why Travel With Us */}
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-gold mb-1.5 font-semibold">
                  Why Travel With Us? (Customizable per destination) *
                </label>
                <textarea
                  rows={3}
                  required
                  value={editingDest.whyTravelWithUs}
                  onChange={(e) =>
                    setEditingDest({
                      ...editingDest,
                      whyTravelWithUs: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/15 text-white text-base sm:text-sm focus:outline-none focus:border-gold"
                />
              </div>

              {/* Pickup, Travel Tips & Linked Packages */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/70 mb-1.5 font-medium">
                    Pickup &amp; Departure Logistics (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={editingDest.pickupAndDeparture || ""}
                    onChange={(e) =>
                      setEditingDest({
                        ...editingDest,
                        pickupAndDeparture: e.target.value,
                      })
                    }
                    placeholder="e.g. Pickup from Kozhikode (Calicut), Calicut Airport (CCJ), or Cochin."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/15 text-white text-xs focus:outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/70 mb-1.5 font-medium">
                    Travel Tips (One per line)
                  </label>
                  <textarea
                    rows={2}
                    value={(editingDest.travelTips || []).join("\n")}
                    onChange={(e) =>
                      setEditingDest({
                        ...editingDest,
                        travelTips: e.target.value
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="Book early during holiday seasons..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.04] border border-white/15 text-white text-xs focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-white/70 mb-1.5 font-medium">
                  Related Tour Package Slugs (Comma-separated)
                </label>
                <input
                  type="text"
                  value={(editingDest.relatedPackageSlugs || []).join(", ")}
                  onChange={(e) =>
                    setEditingDest({
                      ...editingDest,
                      relatedPackageSlugs: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="kerala-family-tour-package-munnar-thekkady-alleppey"
                  className="w-full px-3.5 py-2 rounded-lg bg-white/[0.04] border border-white/15 text-white text-xs font-mono focus:outline-none focus:border-gold"
                />
              </div>

              {/* Destination SEO Overrides & Snippet Preview */}
              <SeoSnippetPreview
                seo={editingDest.seo || {}}
                onChange={(nextSeo) =>
                  setEditingDest({ ...editingDest, seo: nextSeo })
                }
                fallbackTitle={`${editingDest.name || "Destination"} Tour Packages & Guide | Joshy Travels`}
                fallbackDescription={
                  editingDest.introSummary ||
                  editingDest.tagline ||
                  "Explore custom tour packages by Joshy Tours & Travels LLP."
                }
                urlPath={`/destinations/${editingDest.slug || "destination"}`}
              />

              {/* Featured & Published Toggles */}
              <div className="flex flex-wrap items-center gap-6 p-4 rounded-xl bg-white/[0.02] border border-white/10">
                <label className="flex items-center gap-2.5 text-xs sm:text-sm text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingDest.featured}
                    onChange={(e) =>
                      setEditingDest({
                        ...editingDest,
                        featured: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-[#FFD700]"
                  />
                  <span>Featured on Homepage</span>
                </label>

                <label className="flex items-center gap-2.5 text-xs sm:text-sm text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingDest.published !== false}
                    onChange={(e) =>
                      setEditingDest({
                        ...editingDest,
                        published: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-[#FFD700]"
                  />
                  <span>Published on Public Website</span>
                </label>
              </div>

              {/* Modal Submit Bar */}
              <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingDest(null)}
                  className="px-5 py-2.5 rounded-lg border border-white/20 text-white text-xs sm:text-sm hover:border-gold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-gold text-black font-semibold text-xs sm:text-sm hover:bg-white transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Committing...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save &amp; Publish to GitHub</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
