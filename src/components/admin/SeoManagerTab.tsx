"use client";

import { useState, useEffect, useCallback } from "react";
import {
  BarChart3,
  FileText,
  Building2,
  BookOpen,
  HelpCircle,
  Image as ImageIcon,
  Settings,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import OverviewPanel from "@/components/admin/seo/OverviewPanel";
import PageSeoPanel from "@/components/admin/seo/PageSeoPanel";
import BusinessLocalPanel from "@/components/admin/seo/BusinessLocalPanel";
import GuidesPanel from "@/components/admin/seo/GuidesPanel";
import FaqsPanel from "@/components/admin/seo/FaqsPanel";
import MediaSeoPanel from "@/components/admin/seo/MediaSeoPanel";
import TechnicalSettingsPanel from "@/components/admin/seo/TechnicalSettingsPanel";
import type { SeoOverviewMetrics } from "@/lib/seo/overview";
import type { SeoSettingsData } from "@/types/seo";

type SeoSubTab =
  | "overview"
  | "pages"
  | "business"
  | "guides"
  | "faqs"
  | "media"
  | "technical";

const SUBTABS: Array<{ id: SeoSubTab; label: string; icon: React.ElementType }> = [
  { id: "overview", label: "Overview", icon: BarChart3 },
  { id: "pages", label: "Page SEO", icon: FileText },
  { id: "business", label: "Business & Local SEO", icon: Building2 },
  { id: "guides", label: "Blog & Guides", icon: BookOpen },
  { id: "faqs", label: "FAQs", icon: HelpCircle },
  { id: "media", label: "Media SEO", icon: ImageIcon },
  { id: "technical", label: "Technical Settings", icon: Settings },
];

export default function SeoManagerTab() {
  const [subtab, setSubtab] = useState<SeoSubTab>("overview");
  const [settings, setSettings] = useState<SeoSettingsData | null>(null);
  const [overview, setOverview] = useState<SeoOverviewMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadSeoData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/seo");
      const json = await res.json();
      if (json.data) setSettings(json.data);
      if (json.overview) setOverview(json.overview);
    } catch {
      setStatus({ type: "error", text: "Failed to load SEO Manager data." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/seo")
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        if (json.data) setSettings(json.data);
        if (json.overview) setOverview(json.overview);
      })
      .catch(() => {
        if (active) {
          setStatus({ type: "error", text: "Failed to load SEO Manager data." });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveSettings = async (next: SeoSettingsData, msg: string) => {
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch("/api/admin/seo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save SEO settings");
      setSettings(json.data);
      setStatus({ type: "success", text: msg });
      await loadSeoData();
    } catch (err) {
      setStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save SEO settings",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-white">
          SEO Manager &amp; Local Presence
        </h2>
        <p className="text-xs text-white/60">
          Centralized search metadata, Kozhikode &amp; Thamarassery LocalBusiness Schema, travel guides, FAQs, media alt attributes, and redirects.
        </p>
      </div>

      {/* Sub-Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-white/10 scrollbar-none">
        {SUBTABS.map((t) => {
          const Icon = t.icon;
          const active = subtab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSubtab(t.id);
                setStatus(null);
              }}
              className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? "bg-gold text-black"
                  : "bg-zinc-950 border border-white/10 text-white/75 hover:border-gold/50 hover:text-white"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {status && (
        <div
          className={`p-4 rounded-xl border text-xs flex items-center gap-2 ${
            status.type === "error"
              ? "bg-red-950/30 border-red-500/40 text-red-200"
              : "bg-emerald-950/30 border-emerald-500/40 text-emerald-200"
          }`}
        >
          {status.type === "error" ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{status.text}</span>
        </div>
      )}

      {loading && !settings ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-6 h-6 text-gold animate-spin" />
        </div>
      ) : (
        <>
          {subtab === "overview" && (
            <OverviewPanel
              overview={overview}
              settings={settings}
              onNavigateSubtab={(s) => setSubtab(s as SeoSubTab)}
            />
          )}
          {subtab === "pages" && settings && (
            <PageSeoPanel
              settings={settings}
              onSaveSettings={handleSaveSettings}
              saving={saving}
            />
          )}
          {subtab === "business" && (
            <BusinessLocalPanel onStatus={setStatus} />
          )}
          {subtab === "guides" && <GuidesPanel onStatus={setStatus} />}
          {subtab === "faqs" && <FaqsPanel onStatus={setStatus} />}
          {subtab === "media" && settings && (
            <MediaSeoPanel
              settings={settings}
              onSaveSettings={handleSaveSettings}
              saving={saving}
            />
          )}
          {subtab === "technical" && settings && (
            <TechnicalSettingsPanel
              settings={settings}
              onSaveSettings={handleSaveSettings}
              saving={saving}
              onStatus={setStatus}
            />
          )}
        </>
      )}
    </div>
  );
}
