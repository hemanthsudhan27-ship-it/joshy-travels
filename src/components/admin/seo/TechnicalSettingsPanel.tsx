"use client";

import { useState, useEffect } from "react";
import { Save, Plus, Trash2, Loader2, ExternalLink } from "lucide-react";
import type { RedirectRule, SeoSettingsData } from "@/types/seo";

interface TechnicalSettingsPanelProps {
  settings: SeoSettingsData;
  onSaveSettings: (next: SeoSettingsData, msg: string) => Promise<void>;
  saving: boolean;
  onStatus: (s: { type: "success" | "error"; text: string } | null) => void;
}

export default function TechnicalSettingsPanel({
  settings,
  onSaveSettings,
  saving,
  onStatus,
}: TechnicalSettingsPanelProps) {
  const [siteUrl, setSiteUrl] = useState(settings.siteUrl);
  const [siteName, setSiteName] = useState(settings.siteName);
  const [defaultOgImage, setDefaultOgImage] = useState(settings.defaultOgImage);
  const [gscToken, setGscToken] = useState(settings.googleSiteVerification || "");
  const [gaId, setGaId] = useState(settings.gaMeasurementId || "");

  const [redirects, setRedirects] = useState<RedirectRule[]>([]);
  const [loadingRedirects, setLoadingRedirects] = useState(true);
  const [sourcePath, setSourcePath] = useState("");
  const [destinationPath, setDestinationPath] = useState("");
  const [permanent, setPermanent] = useState(true);

  const loadRedirects = async () => {
    try {
      const res = await fetch("/api/admin/redirects");
      const json = await res.json();
      if (json.items) setRedirects(json.items);
    } catch {
      // Ignore
    } finally {
      setLoadingRedirects(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/redirects")
      .then((res) => res.json())
      .then((json) => {
        if (active && json.items) setRedirects(json.items);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingRedirects(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveTechnical = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveSettings(
      {
        ...settings,
        siteUrl,
        siteName,
        defaultOgImage,
        googleSiteVerification: gscToken,
        gaMeasurementId: gaId,
      },
      "Saved canonical domain, Search Console verification, and consent-gated analytics settings."
    );
  };

  const handleAddRedirect = async (e: React.FormEvent) => {
    e.preventDefault();
    onStatus(null);
    try {
      const res = await fetch("/api/admin/redirects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourcePath,
          destinationPath,
          permanent,
          active: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to add redirect");
      setSourcePath("");
      setDestinationPath("");
      onStatus({
        type: "success",
        text: `Redirect ${json.item.sourcePath} -> ${json.item.destinationPath} added.`,
      });
      await loadRedirects();
    } catch (err) {
      onStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to add redirect",
      });
    }
  };

  const handleDeleteRedirect = async (id: string) => {
    if (!confirm("Delete this redirect rule?")) return;
    try {
      const res = await fetch(`/api/admin/redirects?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to remove redirect");
      await loadRedirects();
    } catch {
      onStatus({ type: "error", text: "Failed to delete redirect rule." });
    }
  };

  return (
    <div className="space-y-8">
      {/* Domain, Verification & Analytics */}
      <form
        onSubmit={handleSaveTechnical}
        className="p-6 rounded-2xl bg-zinc-950 border border-white/10 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-heading text-xl font-bold text-white">
              Technical SEO, Search Console &amp; Analytics
            </h3>
            <p className="text-xs text-white/60">
              Configure your canonical host, Search Console verification meta tag, and optional consent-gated GA4 Measurement ID.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="min-h-[40px] inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gold text-black font-bold text-xs hover:bg-white cursor-pointer disabled:opacity-50 self-start sm:self-auto"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Save Technical Settings</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Canonical Production URL *
            </label>
            <input
              type="url"
              required
              value={siteUrl}
              onChange={(e) => setSiteUrl(e.target.value)}
              placeholder="https://joshytravels.com"
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Default Site Name
            </label>
            <input
              type="text"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Google Search Console Verification Content Token
            </label>
            <input
              type="text"
              value={gscToken}
              onChange={(e) => setGscToken(e.target.value)}
              placeholder="e.g. abc123XYZ_verification_token"
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white font-mono"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Google Analytics GA4 Measurement ID (Consent-Gated)
            </label>
            <input
              type="text"
              value={gaId}
              onChange={(e) => setGaId(e.target.value)}
              placeholder="G-XXXXXXXXXX (leave blank to disable)"
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white font-mono"
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Default Social Share Image Fallback
            </label>
            <input
              type="text"
              value={defaultOgImage}
              onChange={(e) => setDefaultOgImage(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>
        </div>

        {/* Search Console Guidance */}
        <div className="p-4 rounded-xl bg-black/60 border border-white/10 text-xs text-white/75 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-gold uppercase tracking-wider text-[11px]">
              Google Search Console Setup Steps
            </span>
            <a
              href="https://search.google.com/search-console"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold hover:text-white inline-flex items-center gap-1 font-semibold"
            >
              <span>Search Console</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <p>
            1. Add your live domain property in Search Console using DNS TXT or HTML tag verification (paste the content token above). 2. Submit{" "}
            <code className="text-gold">{siteUrl.replace(/\/+$/, "")}/sitemap.xml</code>. 3. Use URL Inspection on <code className="text-gold">/</code>, <code className="text-gold">/destinations/kerala</code>, <code className="text-gold">/packages</code>, and <code className="text-gold">/contact</code>, and monitor real queries, impressions, CTR, and landing pages directly inside Search Console.
          </p>
        </div>
      </form>

      {/* Redirect Manager */}
      <div className="p-6 rounded-2xl bg-zinc-950 border border-white/10 space-y-5">
        <div>
          <h3 className="font-heading text-xl font-bold text-white">
            URL Redirect Manager
          </h3>
          <p className="text-xs text-white/60">
            Slug changes on published destinations, packages, and guides automatically record a 308 permanent redirect here. Loop and `/admin` overrides are blocked server-side.
          </p>
        </div>

        <form onSubmit={handleAddRedirect} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-4">
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Old Path
            </label>
            <input
              type="text"
              required
              value={sourcePath}
              onChange={(e) => setSourcePath(e.target.value)}
              placeholder="/old-page"
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white font-mono"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Target Path
            </label>
            <input
              type="text"
              required
              value={destinationPath}
              onChange={(e) => setDestinationPath(e.target.value)}
              placeholder="/destinations/kerala"
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white font-mono"
            />
          </div>

          <div className="sm:col-span-2 flex items-center h-[38px]">
            <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={permanent}
                onChange={(e) => setPermanent(e.target.checked)}
                className="accent-[#FFD700] w-4 h-4"
              />
              <span className="text-white/80">308 Perm</span>
            </label>
          </div>

          <button
            type="submit"
            className="sm:col-span-2 min-h-[38px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gold text-black text-xs font-bold hover:bg-white cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </form>

        {loadingRedirects ? (
          <Loader2 className="w-5 h-5 text-gold animate-spin" />
        ) : redirects.length === 0 ? (
          <p className="text-xs text-white/50">No redirect rules configured yet.</p>
        ) : (
          <div className="space-y-2">
            {redirects.map((r) => (
              <div
                key={r.id}
                className="p-3.5 rounded-xl bg-black/60 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="font-mono text-white truncate">
                    <span className="text-amber-300">{r.sourcePath}</span>{" "}
                    <span className="text-white/40">&rarr;</span>{" "}
                    <span className="text-emerald-300">{r.destinationPath}</span>{" "}
                    <span className="text-[10px] text-white/50">
                      ({r.permanent ? "308" : "307"})
                    </span>
                  </div>
                  {r.note && <p className="text-[11px] text-white/50">{r.note}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteRedirect(r.id)}
                  className="text-red-400 hover:text-red-300 self-end sm:self-center p-1.5 cursor-pointer"
                  aria-label="Delete redirect"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
