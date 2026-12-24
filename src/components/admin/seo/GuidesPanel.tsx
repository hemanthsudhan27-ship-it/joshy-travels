"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, Save, X, Loader2, Eye } from "lucide-react";
import SeoSnippetPreview from "@/components/admin/SeoSnippetPreview";
import type { GuideBlock, TravelGuide } from "@/types/seo";

interface GuidesPanelProps {
  onStatus: (s: { type: "success" | "error"; text: string } | null) => void;
}

export default function GuidesPanel({ onStatus }: GuidesPanelProps) {
  const [guides, setGuides] = useState<TravelGuide[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<TravelGuide | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadGuides = async () => {
    try {
      const res = await fetch("/api/admin/guides");
      const json = await res.json();
      if (json.items) setGuides(json.items);
    } catch {
      onStatus({ type: "error", text: "Failed to load travel guides." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/guides")
      .then((res) => res.json())
      .then((json) => {
        if (active && json.items) setGuides(json.items);
      })
      .catch(() => {
        if (active) {
          onStatus({ type: "error", text: "Failed to load travel guides." });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onStatus]);

  const handleCreate = () => {
    const now = new Date().toISOString();
    setIsNew(true);
    setEditing({
      id: `guide-${Date.now()}`,
      slug: "",
      title: "",
      excerpt: "",
      category: "Kerala Travel",
      author: "Joshy Tours & Travels Editorial Team",
      featuredImage: "/images/hero/hero-hd.jpg",
      imageAlt: "",
      blocks: [{ id: `blk-${Date.now()}`, type: "paragraph", text: "" }],
      relatedDestinationSlugs: ["kerala"],
      relatedPackageSlugs: [],
      faqs: [],
      seo: { noIndex: false, noFollow: false },
      published: false,
      createdAt: now,
      updatedAt: now,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    onStatus(null);
    try {
      const res = await fetch("/api/admin/guides", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save guide");
      onStatus({
        type: "success",
        text: `Guide "${json.item.title}" saved${
          json.createdRedirect ? " with automatic slug redirect" : ""
        }.`,
      });
      setEditing(null);
      await loadGuides();
    } catch (err) {
      onStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Save failed",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete guide "${title}"?`)) return;
    try {
      const res = await fetch(`/api/admin/guides?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      onStatus({ type: "success", text: `Deleted guide "${title}".` });
      await loadGuides();
    } catch {
      onStatus({ type: "error", text: "Failed to delete guide." });
    }
  };

  if (editing) {
    return (
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <h3 className="font-heading text-xl font-bold text-white">
            {isNew ? "Create Travel Guide" : `Edit Guide: ${editing.title}`}
          </h3>
          <div className="flex flex-wrap gap-2">
            {!isNew && editing.slug && (
              <Link
                href={`/admin/preview/guides/${editing.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gold/40 text-gold text-xs font-semibold"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/15 text-xs text-white/80 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[40px] inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gold text-black font-bold text-xs cursor-pointer"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>{saving ? "Saving..." : "Save Guide"}</span>
            </button>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-zinc-950 border border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Title *
            </label>
            <input
              type="text"
              required
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Slug
            </label>
            <input
              type="text"
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              placeholder="auto-generated"
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Excerpt
            </label>
            <textarea
              rows={2}
              value={editing.excerpt}
              onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Category
            </label>
            <input
              type="text"
              value={editing.category}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Featured Image URL &amp; Alt Text
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={editing.featuredImage}
                onChange={(e) =>
                  setEditing({ ...editing, featuredImage: e.target.value })
                }
                className="bg-black border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={editing.imageAlt}
                onChange={(e) => setEditing({ ...editing, imageAlt: e.target.value })}
                placeholder="Alt text"
                className="bg-black border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          {/* Structured Content Blocks */}
          <div className="md:col-span-2 space-y-3 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gold">
                Article Content Blocks ({editing.blocks.length})
              </span>
              <div className="flex flex-wrap gap-2">
                {(["heading", "paragraph", "list", "callout"] as GuideBlock["type"][]).map(
                  (t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          blocks: [
                            ...editing.blocks,
                            {
                              id: `blk-${Date.now()}-${editing.blocks.length}`,
                              type: t,
                              ...(t === "list" ? { items: [""] } : { text: "" }),
                            },
                          ],
                        })
                      }
                      className="px-2.5 py-1 rounded-lg border border-gold/40 text-gold text-[11px] font-semibold hover:bg-gold hover:text-black cursor-pointer capitalize"
                    >
                      + {t}
                    </button>
                  )
                )}
              </div>
            </div>

            {editing.blocks.map((blk, idx) => (
              <div
                key={blk.id}
                className="p-3 rounded-xl bg-black/60 border border-white/10 space-y-2"
              >
                <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-gold font-semibold">
                  <span>{blk.type}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        blocks: editing.blocks.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-red-400 hover:text-red-300 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
                {blk.type === "list" ? (
                  <textarea
                    rows={3}
                    value={(blk.items || []).join("\n")}
                    onChange={(e) => {
                      const next = [...editing.blocks];
                      next[idx] = { ...blk, items: e.target.value.split("\n") };
                      setEditing({ ...editing, blocks: next });
                    }}
                    placeholder="One list item per line"
                    className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
                  />
                ) : (
                  <textarea
                    rows={blk.type === "heading" ? 1 : 3}
                    value={blk.text || ""}
                    onChange={(e) => {
                      const next = [...editing.blocks];
                      next[idx] = { ...blk, text: e.target.value };
                      setEditing({ ...editing, blocks: next });
                    }}
                    className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
                  />
                )}
              </div>
            ))}
          </div>

          <div className="md:col-span-2 pt-2">
            <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={editing.published}
                onChange={(e) =>
                  setEditing({ ...editing, published: e.target.checked })
                }
                className="accent-[#FFD700] w-4 h-4"
              />
              <span className="font-semibold text-white">
                Publish Guide Publicly &amp; Include in Sitemap
              </span>
            </label>
          </div>
        </div>

        <SeoSnippetPreview
          seo={editing.seo || {}}
          onChange={(nextSeo) => setEditing({ ...editing, seo: nextSeo })}
          fallbackTitle={`${editing.title || "Travel Guide"} | Joshy Travels`}
          fallbackDescription={editing.excerpt || "Editorial Kerala travel guide."}
          urlPath={`/guides/${editing.slug || "new-guide"}`}
        />
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-heading text-xl font-bold text-white">
            Blog &amp; Travel Guides CMS
          </h3>
          <p className="text-xs text-white/60">
            Review seeded Kerala &amp; Kozhikode drafts before publishing. Drafts stay invisible to visitors and crawlers until published.
          </p>
        </div>
        <button
          type="button"
          onClick={handleCreate}
          className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gold text-black font-bold text-xs hover:bg-white cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Guide</span>
        </button>
      </div>

      {loading ? (
        <div className="py-12 flex justify-center">
          <Loader2 className="w-6 h-6 text-gold animate-spin" />
        </div>
      ) : (
        <div className="space-y-3">
          {guides.map((g) => (
            <div
              key={g.id}
              className="p-5 rounded-2xl bg-zinc-950 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                      g.published
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {g.published ? "Published" : "Draft"}
                  </span>
                  <span className="text-[11px] text-gold font-semibold">
                    {g.category}
                  </span>
                </div>
                <h4 className="font-heading text-base font-bold text-white">
                  {g.title}
                </h4>
                <p className="text-xs text-white/50 font-mono truncate">
                  /guides/{g.slug}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href={`/admin/preview/guides/${g.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[36px] px-3 py-1.5 rounded-lg border border-white/15 text-xs text-white/80 hover:text-gold inline-flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setIsNew(false);
                    setEditing(JSON.parse(JSON.stringify(g)));
                  }}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white/5 hover:bg-gold hover:text-black text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(g.id, g.title)}
                  className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-red-950/30 hover:bg-red-600 text-red-300 hover:text-white text-xs cursor-pointer"
                  aria-label={`Delete ${g.title}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
