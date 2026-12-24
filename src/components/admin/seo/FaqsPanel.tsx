"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, ArrowUp, ArrowDown, Save, Loader2 } from "lucide-react";
import type { FaqItem, FaqPageTarget } from "@/types/seo";

const PAGE_TARGETS: Array<{ value: FaqPageTarget; label: string }> = [
  { value: "home", label: "Homepage" },
  { value: "contact", label: "Contact Page" },
  { value: "services", label: "Services Page" },
  { value: "destinations", label: "Destinations" },
  { value: "packages", label: "Packages" },
  { value: "guides", label: "Travel Guides" },
];

interface FaqsPanelProps {
  onStatus: (s: { type: "success" | "error"; text: string } | null) => void;
}

export default function FaqsPanel({ onStatus }: FaqsPanelProps) {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/faqs")
      .then((res) => res.json())
      .then((json) => {
        if (active && json.items) setFaqs(json.items);
      })
      .catch(() => {
        if (active) onStatus({ type: "error", text: "Failed to load FAQs." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onStatus]);

  const handleAdd = () => {
    const newFaq: FaqItem = {
      id: `faq-${Date.now()}`,
      question: "New Question",
      answer: "Provide an accurate, helpful answer.",
      pageTarget: "contact",
      order: faqs.length + 1,
      active: true,
      updatedAt: new Date().toISOString(),
    };
    setFaqs([...faqs, newFaq]);
  };

  const moveItem = (index: number, dir: -1 | 1) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= faqs.length) return;
    const copy = [...faqs];
    [copy[index], copy[nextIdx]] = [copy[nextIdx], copy[index]];
    setFaqs(copy.map((item, i) => ({ ...item, order: i + 1 })));
  };

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    onStatus(null);
    try {
      const res = await fetch("/api/admin/faqs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: faqs }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save FAQs");
      setFaqs(json.items || faqs);
      onStatus({
        type: "success",
        text: "FAQs saved and synced across public pages and FAQPage Schema.",
      });
    } catch (err) {
      onStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save FAQs",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-12 flex justify-center">
        <Loader2 className="w-6 h-6 text-gold animate-spin" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSaveAll} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-heading text-xl font-bold text-white">
            FAQ Management
          </h3>
          <p className="text-xs text-white/60">
            Visible page FAQs and eligible FAQPage Schema are rendered from this single source.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleAdd}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gold/40 text-gold text-xs font-semibold hover:bg-gold hover:text-black cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add FAQ</span>
          </button>
          <button
            type="submit"
            disabled={saving}
            className="min-h-[40px] inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gold text-black font-bold text-xs hover:bg-white cursor-pointer disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{saving ? "Saving..." : "Save FAQ Order & Content"}</span>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, idx) => (
          <div
            key={faq.id}
            className="p-5 rounded-2xl bg-zinc-950 border border-white/10 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-mono text-gold font-bold">
                  #{idx + 1}
                </span>
                <select
                  value={faq.pageTarget}
                  onChange={(e) => {
                    const copy = [...faqs];
                    copy[idx] = {
                      ...faq,
                      pageTarget: e.target.value as FaqPageTarget,
                    };
                    setFaqs(copy);
                  }}
                  className="bg-black border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white"
                >
                  {PAGE_TARGETS.map((pt) => (
                    <option key={pt.value} value={pt.value}>
                      {pt.label}
                    </option>
                  ))}
                </select>
                <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={faq.active}
                    onChange={(e) => {
                      const copy = [...faqs];
                      copy[idx] = { ...faq, active: e.target.checked };
                      setFaqs(copy);
                    }}
                    className="accent-[#FFD700] w-3.5 h-3.5"
                  />
                  <span className="text-white/80">Active</span>
                </label>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveItem(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 rounded-lg border border-white/10 text-white/70 hover:text-gold disabled:opacity-30 cursor-pointer"
                  aria-label="Move FAQ up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveItem(idx, 1)}
                  disabled={idx === faqs.length - 1}
                  className="p-1.5 rounded-lg border border-white/10 text-white/70 hover:text-gold disabled:opacity-30 cursor-pointer"
                  aria-label="Move FAQ down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!confirm("Remove this FAQ?")) return;
                    setFaqs(faqs.filter((_, i) => i !== idx));
                  }}
                  className="p-1.5 rounded-lg bg-red-950/30 text-red-300 hover:bg-red-600 hover:text-white cursor-pointer"
                  aria-label="Delete FAQ"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <input
              type="text"
              required
              value={faq.question}
              onChange={(e) => {
                const copy = [...faqs];
                copy[idx] = { ...faq, question: e.target.value };
                setFaqs(copy);
              }}
              placeholder="FAQ Question"
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white font-medium"
            />
            <textarea
              rows={2}
              required
              value={faq.answer}
              onChange={(e) => {
                const copy = [...faqs];
                copy[idx] = { ...faq, answer: e.target.value };
                setFaqs(copy);
              }}
              placeholder="FAQ Answer"
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white/85"
            />
          </div>
        ))}
      </div>
    </form>
  );
}
