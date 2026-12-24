"use client";

import { useState, useEffect } from "react";
import { Save, Loader2, ExternalLink } from "lucide-react";
import Link from "next/link";
import SeoSnippetPreview from "@/components/admin/SeoSnippetPreview";
import type { PageSeoEntry, SeoSettingsData, TourPackage } from "@/types/seo";
import type { DestinationGuide } from "@/types/destination";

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
  const [scope, setScope] = useState<"pages" | "destinations" | "packages">("pages");
  const [selectedKey, setSelectedKey] = useState<string>(
    settings.pages[0]?.pageKey || "home"
  );
  const [pagesDraft, setPagesDraft] = useState<PageSeoEntry[]>(settings.pages);

  const [destinations, setDestinations] = useState<DestinationGuide[]>([]);
  const [selectedDestId, setSelectedDestId] = useState<string>("");
  const [packages, setPackages] = useState<TourPackage[]>([]);
  const [selectedPkgId, setSelectedPkgId] = useState<string>("");
  const [entitySaving, setEntitySaving] = useState(false);
  const [entityMsg, setEntityMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/destinations").then((r) => r.json()),
      fetch("/api/admin/packages").then((r) => r.json()),
    ])
      .then(([destJson, pkgJson]) => {
        if (!active) return;
        if (Array.isArray(destJson?.items)) {
          setDestinations(destJson.items);
          if (destJson.items[0]) setSelectedDestId(destJson.items[0].id);
        }
        if (Array.isArray(pkgJson?.items)) {
          setPackages(pkgJson.items);
          if (pkgJson.items[0]) setSelectedPkgId(pkgJson.items[0].id);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const activeIndex = pagesDraft.findIndex((p) => p.pageKey === selectedKey);
  const activePage = pagesDraft[activeIndex] || pagesDraft[0];

  const activeDestIdx = destinations.findIndex((d) => d.id === selectedDestId);
  const activeDest = destinations[activeDestIdx] || destinations[0];

  const activePkgIdx = packages.findIndex((p) => p.id === selectedPkgId);
  const activePkg = packages[activePkgIdx] || packages[0];

  const handleSaveStatic = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveSettings(
      { ...settings, pages: pagesDraft },
      `Saved SEO metadata for "${activePage?.pageName || "pages"}" and revalidated public routes.`
    );
  };

  const handleSaveDestinationSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDest) return;
    setEntitySaving(true);
    setEntityMsg(null);
    try {
      const res = await fetch("/api/admin/destinations", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(activeDest),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save destination SEO");
      setEntityMsg(`Saved SEO metadata for destination "${activeDest.name}".`);
    } catch (err) {
      setEntityMsg(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setEntitySaving(false);
    }
  };

  const handleSavePackageSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePkg) return;
    setEntitySaving(true);
    setEntityMsg(null);
    try {
      const res = await fetch("/api/admin/packages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(activePkg),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save package SEO");
      setEntityMsg(`Saved SEO metadata for package "${activePkg.name}".`);
    } catch (err) {
      setEntityMsg(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setEntitySaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-4">
        {[
          { id: "pages" as const, label: `Static Pages (${pagesDraft.length})` },
          { id: "destinations" as const, label: `Destinations SEO (${destinations.length})` },
          { id: "packages" as const, label: `Packages SEO (${packages.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setScope(tab.id);
              setEntityMsg(null);
            }}
            className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              scope === tab.id
                ? "bg-white text-black"
                : "bg-zinc-950 border border-white/15 text-white/75 hover:border-gold/50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {entityMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/40 text-emerald-200 text-xs">
          {entityMsg}
        </div>
      )}

      {scope === "pages" && activePage && (
        <form onSubmit={handleSaveStatic} className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-heading text-xl font-bold text-white">
                Static Page SEO Manager
              </h3>
              <p className="text-xs text-white/60">
                Configure titles, meta descriptions, canonicals, and Open Graph settings for static public routes.
              </p>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold text-black font-bold text-xs hover:bg-white transition-colors cursor-pointer disabled:opacity-50 self-start sm:self-auto"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{saving ? "Publishing..." : "Save & Publish Page SEO"}</span>
            </button>
          </div>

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
      )}

      {scope === "destinations" && activeDest && (
        <form onSubmit={handleSaveDestinationSeo} className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-heading text-xl font-bold text-white">
                Destination SEO Manager
              </h3>
              <p className="text-xs text-white/60">
                Override SEO metadata, canonical URLs, and indexing rules for `/destinations/[slug]`.
              </p>
            </div>
            <button
              type="submit"
              disabled={entitySaving}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold text-black font-bold text-xs hover:bg-white cursor-pointer disabled:opacity-50"
            >
              {entitySaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save Destination SEO</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {destinations.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDestId(d.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  activeDest.id === d.id
                    ? "bg-gold text-black"
                    : "bg-zinc-950 border border-white/10 text-white/75 hover:border-gold/50"
                }`}
              >
                {d.name}
              </button>
            ))}
          </div>

          <div className="p-5 rounded-2xl bg-zinc-950 border border-white/10">
            <SeoSnippetPreview
              seo={activeDest.seo || {}}
              siteUrl={settings.siteUrl}
              urlPath={`/destinations/${activeDest.slug}`}
              fallbackTitle={`${activeDest.name} Tour Packages & Travel Guide | Joshy Travels`}
              fallbackDescription={activeDest.introSummary || activeDest.tagline}
              onChange={(nextSeo) => {
                const copy = [...destinations];
                copy[activeDestIdx] = { ...activeDest, seo: nextSeo };
                setDestinations(copy);
              }}
            />
          </div>
        </form>
      )}

      {scope === "packages" && activePkg && (
        <form onSubmit={handleSavePackageSeo} className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-heading text-xl font-bold text-white">
                Tour Package SEO Manager
              </h3>
              <p className="text-xs text-white/60">
                Override SEO metadata, canonical URLs, and indexing rules for `/packages/[slug]`.
              </p>
            </div>
            <button
              type="submit"
              disabled={entitySaving}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold text-black font-bold text-xs hover:bg-white cursor-pointer disabled:opacity-50"
            >
              {entitySaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save Package SEO</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {packages.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPkgId(p.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  activePkg.id === p.id
                    ? "bg-gold text-black"
                    : "bg-zinc-950 border border-white/10 text-white/75 hover:border-gold/50"
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="p-5 rounded-2xl bg-zinc-950 border border-white/10">
            <SeoSnippetPreview
              seo={activePkg.seo || {}}
              siteUrl={settings.siteUrl}
              urlPath={`/packages/${activePkg.slug}`}
              fallbackTitle={`${activePkg.name} (${activePkg.durationLabel}) | Joshy Travels`}
              fallbackDescription={activePkg.description}
              onChange={(nextSeo) => {
                const copy = [...packages];
                copy[activePkgIdx] = { ...activePkg, seo: nextSeo };
                setPackages(copy);
              }}
            />
          </div>
        </form>
      )}
    </div>
  );
}
