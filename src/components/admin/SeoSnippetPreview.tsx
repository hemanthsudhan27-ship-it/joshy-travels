"use client";

import type { SeoOverrideFields } from "@/types/seo";

interface SeoSnippetPreviewProps {
  seo: SeoOverrideFields;
  onChange: (next: SeoOverrideFields) => void;
  fallbackTitle: string;
  fallbackDescription: string;
  urlPath: string;
  siteUrl?: string;
}

export default function SeoSnippetPreview({
  seo,
  onChange,
  fallbackTitle,
  fallbackDescription,
  urlPath,
  siteUrl = "https://joshytravels.com",
}: SeoSnippetPreviewProps) {
  const effectiveTitle = seo.title?.trim() || fallbackTitle;
  const effectiveDesc = seo.description?.trim() || fallbackDescription;
  const secondaryRaw = (seo.secondaryKeywords || []).join(", ");

  const titleLen = effectiveTitle.length;
  const descLen = effectiveDesc.length;

  return (
    <div className="rounded-xl bg-black/60 border border-white/10 p-5 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-gold block">
            SEO Metadata &amp; Snippet Preview
          </span>
          <p className="text-[11px] text-white/50">
            Leave SEO title or description blank to automatically inherit from page content.
          </p>
        </div>
      </div>

      {/* Live Illustrative Google Snippet Preview */}
      <div className="rounded-lg bg-zinc-950 border border-white/10 p-4 space-y-1">
        <div className="text-[11px] text-emerald-400 truncate">
          {siteUrl.replace(/\/+$/, "")}
          {urlPath === "/" ? "" : urlPath}
        </div>
        <div className="text-base font-medium text-[#8ab4f8] leading-snug line-clamp-2">
          {effectiveTitle || "Untitled Page"}
        </div>
        <div className="text-xs text-white/70 leading-relaxed line-clamp-2">
          {effectiveDesc || "No description provided yet."}
        </div>
        <p className="text-[10px] text-white/40 pt-1">
          Illustrative preview only — Google may dynamically adjust titles or snippets based on search queries.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <div className="flex items-center justify-between mb-1">
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">
              SEO Title Override
            </label>
            <span
              className={`text-[11px] ${
                titleLen > 65 ? "text-amber-400" : "text-white/50"
              }`}
            >
              {titleLen} chars (50–60 recommended)
            </span>
          </div>
          <input
            type="text"
            value={seo.title || ""}
            onChange={(e) => onChange({ ...seo, title: e.target.value })}
            placeholder={fallbackTitle}
            className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <div className="flex items-center justify-between mb-1">
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">
              Meta Description Override
            </label>
            <span
              className={`text-[11px] ${
                descLen > 165 ? "text-amber-400" : "text-white/50"
              }`}
            >
              {descLen} chars (120–158 recommended)
            </span>
          </div>
          <textarea
            rows={2}
            value={seo.description || ""}
            onChange={(e) => onChange({ ...seo, description: e.target.value })}
            placeholder={fallbackDescription}
            className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none resize-none"
          />
        </div>

        <div>
          <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
            Primary Target Keyword (Editorial Note)
          </label>
          <input
            type="text"
            value={seo.primaryKeyword || ""}
            onChange={(e) => onChange({ ...seo, primaryKeyword: e.target.value })}
            placeholder="e.g. Kerala tour packages"
            className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
          />
        </div>

        <div>
          <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
            Secondary Keywords (Comma-separated)
          </label>
          <input
            type="text"
            value={secondaryRaw}
            onChange={(e) =>
              onChange({
                ...seo,
                secondaryKeywords: e.target.value
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            placeholder="e.g. Munnar tour packages, Wayanad holiday"
            className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
          />
        </div>

        <div>
          <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
            Canonical URL Override (optional)
          </label>
          <input
            type="text"
            value={seo.canonicalUrl || ""}
            onChange={(e) => onChange({ ...seo, canonicalUrl: e.target.value })}
            placeholder={urlPath}
            className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
          />
        </div>

        <div>
          <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
            Social Sharing Image (OG Image URL)
          </label>
          <input
            type="text"
            value={seo.ogImage || ""}
            onChange={(e) => onChange({ ...seo, ogImage: e.target.value })}
            placeholder="/images/hero/hero-hd.jpg"
            className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
          />
        </div>

        <div>
          <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
            Social Title (optional)
          </label>
          <input
            type="text"
            value={seo.ogTitle || ""}
            onChange={(e) => onChange({ ...seo, ogTitle: e.target.value })}
            placeholder={effectiveTitle}
            className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
          />
        </div>

        <div>
          <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
            Social Description (optional)
          </label>
          <input
            type="text"
            value={seo.ogDescription || ""}
            onChange={(e) => onChange({ ...seo, ogDescription: e.target.value })}
            placeholder={effectiveDesc}
            className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-white/80">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(seo.noIndex)}
            onChange={(e) => onChange({ ...seo, noIndex: e.target.checked })}
            className="accent-[#FFD700] w-4 h-4"
          />
          <span>Exclude from search indexing (`noindex`)</span>
        </label>

        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(seo.noFollow)}
            onChange={(e) => onChange({ ...seo, noFollow: e.target.checked })}
            className="accent-[#FFD700] w-4 h-4"
          />
          <span>Mark links `nofollow`</span>
        </label>
      </div>
    </div>
  );
}
