"use client";

import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Globe,
  Info,
} from "lucide-react";
import type { SeoOverviewMetrics } from "@/lib/seo/overview";
import type { SeoSettingsData } from "@/types/seo";

interface OverviewPanelProps {
  overview: SeoOverviewMetrics | null;
  settings: SeoSettingsData | null;
  onNavigateSubtab: (subtab: string) => void;
}

export default function OverviewPanel({
  overview,
  settings,
  onNavigateSubtab,
}: OverviewPanelProps) {
  if (!overview || !settings) {
    return (
      <div className="p-8 rounded-2xl bg-zinc-950 border border-white/10 text-sm text-white/60">
        Loading real-time project SEO metrics...
      </div>
    );
  }

  const cards = [
    {
      label: "Indexable Pages",
      value: overview.totalPublishedIndexablePages,
      sub: `${overview.noindexPagesCount} noindex`,
    },
    {
      label: "Published Destinations",
      value: overview.publishedDestinations,
      sub: `${overview.draftDestinations} draft(s)`,
    },
    {
      label: "Published Packages",
      value: overview.publishedPackages,
      sub: `${overview.draftPackages} draft(s)`,
    },
    {
      label: "Published Guides",
      value: overview.publishedGuides,
      sub: `${overview.draftGuides} draft(s)`,
    },
    {
      label: "Missing SEO Titles",
      value: overview.missingTitlesCount,
      warn: overview.missingTitlesCount > 0,
    },
    {
      label: "Missing Descriptions",
      value: overview.missingDescriptionsCount,
      warn: overview.missingDescriptionsCount > 0,
    },
    {
      label: "Duplicate Titles / Descs",
      value: overview.duplicateTitlesCount + overview.duplicateDescriptionsCount,
      warn:
        overview.duplicateTitlesCount + overview.duplicateDescriptionsCount > 0,
    },
    {
      label: "Missing Image Alt Text",
      value: overview.missingImageAltCount,
      warn: overview.missingImageAltCount > 0,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Real Calculated Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className={`p-5 rounded-2xl border ${
              c.warn
                ? "bg-amber-950/20 border-amber-500/40"
                : "bg-zinc-950 border-white/10"
            }`}
          >
            <span className="text-[11px] uppercase tracking-wider text-white/60 block mb-1">
              {c.label}
            </span>
            <span
              className={`font-heading text-2xl sm:text-3xl font-bold block ${
                c.warn ? "text-amber-300" : "text-gold"
              }`}
            >
              {c.value}
            </span>
            {c.sub && (
              <span className="text-[11px] text-white/50 mt-1 block">
                {c.sub}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Sitemap & Search Console Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-6 rounded-2xl bg-zinc-950 border border-white/10 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gold inline-flex items-center gap-2">
              <Globe className="w-4 h-4" />
              Technical Crawl Status
            </span>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
              Active
            </span>
          </div>
          <p className="text-xs text-white/75">
            XML Sitemap &amp; Robots routes are automatically built from published, indexable content.
          </p>
          <div className="text-xs text-white/60 space-y-1">
            <div>
              Active FAQs: <strong className="text-white">{overview.activeFaqsCount}</strong> · Active Redirects:{" "}
              <strong className="text-white">{overview.activeRedirectsCount}</strong>
            </div>
            <div>
              Last Content Update:{" "}
              <span className="text-white font-mono">
                {overview.lastUpdatedAt.slice(0, 19).replace("T", " ")} UTC
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-gold hover:text-white inline-flex items-center gap-1"
            >
              <span>Inspect /sitemap.xml</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/robots.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-gold hover:text-white inline-flex items-center gap-1"
            >
              <span>Inspect /robots.txt</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-zinc-950 border border-white/10 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gold">
              Google Search Console Status
            </span>
            <span
              className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold ${
                settings.googleSiteVerification
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-white/10 text-white/70"
              }`}
            >
              {settings.googleSiteVerification
                ? "Verification Tag Configured"
                : "Not Connected"}
            </span>
          </div>
          <p className="text-xs text-white/70 leading-relaxed">
            Google Search Console impressions, clicks, and rankings are viewed directly in your Search Console property. Live Search Console API syncing is not connected on this server, so no search traffic numbers are estimated or fabricated here.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href="https://search.google.com/search-console"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-gold hover:text-white inline-flex items-center gap-1"
            >
              <span>Open Google Search Console</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => onNavigateSubtab("technical")}
              className="text-xs font-semibold text-white/75 hover:text-gold cursor-pointer"
            >
              Configure Verification Token &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Actionable Warnings */}
      <div className="p-6 rounded-2xl bg-zinc-950 border border-white/10 space-y-4">
        <h3 className="font-heading text-base font-bold text-white">
          Actionable SEO Checks ({overview.warnings.length})
        </h3>
        {overview.warnings.length === 0 ? (
          <div className="flex items-center gap-2 text-xs text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              All published pages have unique titles, descriptions, canonical URLs, and primary image alt text.
            </span>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {overview.warnings.map((w, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-xs text-white/80 p-3 rounded-xl bg-black/60 border border-white/5"
              >
                {w.level === "warning" ? (
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                ) : (
                  <Info className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                )}
                <span>{w.message}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
