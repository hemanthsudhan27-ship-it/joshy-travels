"use client";

import { useState } from "react";
import { Save, Loader2, ExternalLink } from "lucide-react";
import Link from "next/link";
import SeoSnippetPreview from "@/components/admin/SeoSnippetPreview";
import type { PageSeoEntry, SeoSettingsData } from "@/types/seo";

interface PageSeoPanelProps {
  settings: SeoSettingsData;
  onSaveSettings: (next: SeoSettingsData, msg: string) => Promise<void>;
  saving: boolean;
}

export default function PageSeoPanel({
  settings,
  onSaveSettings,
  saving,
}: PageSeoPanelProps) {
  const [selectedKey, setSelectedKey] = useState<string>(
    settings.pages[0]?.pageKey || "home"
  );
  const [pagesDraft, setPagesDraft] = useState<PageSeoEntry[]>(settings.pages);

  const activeIndex = pagesDraft.findIndex((p) => p.pageKey === selectedKey);
  const activePage = pagesDraft[activeIndex] || pagesDraft[0];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveSettings(
      { ...settings, pages: pagesDraft },
      `Saved SEO metadata for "${activePage?.pageName || "pages"}" and revalidated public routes.`
    );
  };

  if (!activePage) return null;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-heading text-xl font-bold text-white">
            Page SEO Manager
          </h3>
          <p className="text-xs text-white/60">
            Configure custom titles, meta descriptions, canonicals, and Open Graph settings for static public routes.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold text-black font-bold text-xs hover:bg-white transition-colors cursor-pointer disabled:opacity-50 self-start sm:self-auto"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>{saving ? "Publishing..." : "Save & Publish Page SEO"}</span>
        </button>
      </div>

      {/* Page Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {pagesDraft.map((p) => (
          <button
            key={p.pageKey}
            type="button"
            onClick={() => setSelectedKey(p.pageKey)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activePage.pageKey === p.pageKey
                ? "bg-gold text-black"
                : "bg-zinc-950 border border-white/10 text-white/75 hover:border-gold/50"
            }`}
          >
            {p.pageName}
          </button>
        ))}
      </div>

      <div className="p-5 rounded-2xl bg-zinc-950 border border-white/10 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-white/10">
          <div>
            <h4 className="font-heading text-lg font-bold text-white">
              {activePage.pageName}
            </h4>
            <p className="text-xs text-white/55 font-mono">
              Public URL: {activePage.path} · Last updated:{" "}
              {(activePage.updatedAt || settings.updatedAt).slice(0, 10)}
            </p>
          </div>
          <Link
            href={activePage.path}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-gold hover:text-white inline-flex items-center gap-1 font-semibold"
          >
            <span>Open Live Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        <SeoSnippetPreview
          seo={activePage.seo}
          siteUrl={settings.siteUrl}
          urlPath={activePage.path}
          fallbackTitle={`${activePage.pageName} | ${settings.siteName}`}
          fallbackDescription="Curated Kerala and international tour packages from Joshy Tours & Travels LLP in Kozhikode (Calicut)."
          onChange={(nextSeo) => {
            const copy = [...pagesDraft];
            copy[activeIndex] = { ...activePage, seo: nextSeo };
            setPagesDraft(copy);
          }}
        />
      </div>
    </form>
  );
}
