"use client";

import { useState, useEffect } from "react";
import { Plus, Save, Trash2, Loader2, MapPin, Building2, CheckCircle2 } from "lucide-react";
import type { BranchLocation, BusinessProfileData } from "@/types/seo";

interface BusinessLocalPanelProps {
  onStatus: (s: { type: "success" | "error"; text: string } | null) => void;
}

export default function BusinessLocalPanel({ onStatus }: BusinessLocalPanelProps) {
  const [profile, setProfile] = useState<BusinessProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/business")
      .then((r) => r.json())
      .then((json) => {
        if (json.data) setProfile(json.data);
      })
      .catch(() => onStatus({ type: "error", text: "Failed to load business profile." }))
      .finally(() => setLoading(false));
  }, [onStatus]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    onStatus(null);
    try {
      const res = await fetch("/api/admin/business", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save business profile");
      setProfile(json.data);
      onStatus({
        type: "success",
        text: "Business profile, office branches, footer, contact page, and LocalBusiness JSON-LD updated.",
      });
    } catch (err) {
      onStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Save failed",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddBranch = () => {
    if (!profile) return;
    const newBranch: BranchLocation = {
      id: `branch-${Date.now()}`,
      name: "New Branch Office",
      isHeadOffice: false,
      addressLine: "",
      locality: "Kozhikode",
      region: "Kerala",
      postalCode: "",
      country: "India",
      phones: [profile.primaryPhone],
      whatsapp: profile.whatsappDisplay,
      email: profile.email,
      openingHours: "Mo-Sa 09:00-20:00",
      active: false,
      updatedAt: new Date().toISOString(),
    };
    setProfile({ ...profile, branches: [...profile.branches, newBranch] });
  };

  if (loading || !profile) {
    return (
      <div className="py-12 flex justify-center">
        <Loader2 className="w-6 h-6 text-gold animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-heading text-xl font-bold text-white">
              Business Profile &amp; Local SEO Branches
            </h3>
            <p className="text-xs text-white/60">
              Single source of truth for Footer, Contact Page, WhatsApp links, and TravelAgency Schema.org JSON-LD.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold text-black font-bold text-xs hover:bg-white transition-colors cursor-pointer disabled:opacity-50 self-start sm:self-auto"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? "Saving..." : "Save Business Profile"}</span>
          </button>
        </div>

        {/* Core Identity */}
        <div className="p-6 rounded-2xl bg-zinc-950 border border-white/10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold">
            <Building2 className="w-4 h-4" />
            <span>Organization Identity &amp; Verified Contact Details</span>
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Legal Business Name *
            </label>
            <input
              type="text"
              required
              value={profile.legalName}
              onChange={(e) => setProfile({ ...profile, legalName: e.target.value })}
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Public Display Name *
            </label>
            <input
              type="text"
              required
              value={profile.displayName}
              onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Alternate Name
            </label>
            <input
              type="text"
              value={profile.alternateName}
              onChange={(e) => setProfile({ ...profile, alternateName: e.target.value })}
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Primary Phone *
            </label>
            <input
              type="text"
              required
              value={profile.primaryPhone}
              onChange={(e) => setProfile({ ...profile, primaryPhone: e.target.value })}
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              WhatsApp Number (Digits Only) *
            </label>
            <input
              type="text"
              required
              value={profile.whatsappNumber}
              onChange={(e) => setProfile({ ...profile, whatsappNumber: e.target.value })}
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              WhatsApp Display Label *
            </label>
            <input
              type="text"
              required
              value={profile.whatsappDisplay}
              onChange={(e) => setProfile({ ...profile, whatsappDisplay: e.target.value })}
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Additional Phone Numbers (Comma-separated)
            </label>
            <input
              type="text"
              value={profile.additionalPhones.join(", ")}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  additionalPhones: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Business Email
            </label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div className="lg:col-span-3">
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Business Summary Description
            </label>
            <textarea
              rows={2}
              value={profile.description}
              onChange={(e) => setProfile({ ...profile, description: e.target.value })}
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Instagram URL (Verified only)
            </label>
            <input
              type="url"
              value={profile.socialProfiles.instagram || ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  socialProfiles: { ...profile.socialProfiles, instagram: e.target.value },
                })
              }
              placeholder="https://instagram.com/..."
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              Facebook URL (Verified only)
            </label>
            <input
              type="url"
              value={profile.socialProfiles.facebook || ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  socialProfiles: { ...profile.socialProfiles, facebook: e.target.value },
                })
              }
              placeholder="https://facebook.com/..."
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
              YouTube URL (Verified only)
            </label>
            <input
              type="url"
              value={profile.socialProfiles.youtube || ""}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  socialProfiles: { ...profile.socialProfiles, youtube: e.target.value },
                })
              }
              placeholder="https://youtube.com/..."
              className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>
        </div>

        {/* Branches */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gold inline-flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Office Branches ({profile.branches.length})
            </span>
            <button
              type="button"
              onClick={handleAddBranch}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-gold/40 text-gold text-xs font-semibold hover:bg-gold hover:text-black cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Branch</span>
            </button>
          </div>

          {profile.branches.map((branch, idx) => (
            <div
              key={branch.id}
              className="p-6 rounded-2xl bg-zinc-950 border border-white/10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              <div className="lg:col-span-2">
                <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
                  Branch Name *
                </label>
                <input
                  type="text"
                  required
                  value={branch.name}
                  onChange={(e) => {
                    const copy = [...profile.branches];
                    copy[idx] = { ...branch, name: e.target.value };
                    setProfile({ ...profile, branches: copy });
                  }}
                  className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="flex items-end justify-between gap-2 pb-1">
                <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={branch.active}
                    onChange={(e) => {
                      const copy = [...profile.branches];
                      copy[idx] = { ...branch, active: e.target.checked };
                      setProfile({ ...profile, branches: copy });
                    }}
                    className="accent-[#FFD700] w-4 h-4"
                  />
                  <span className="text-white font-semibold">Active on Site</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    if (!confirm(`Remove branch "${branch.name}"?`)) return;
                    setProfile({
                      ...profile,
                      branches: profile.branches.filter((_, i) => i !== idx),
                    });
                  }}
                  className="text-xs text-red-400 hover:text-red-300 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>

              <div className="lg:col-span-2">
                <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={branch.addressLine}
                  onChange={(e) => {
                    const copy = [...profile.branches];
                    copy[idx] = { ...branch, addressLine: e.target.value };
                    setProfile({ ...profile, branches: copy });
                  }}
                  className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
                  Locality / City *
                </label>
                <input
                  type="text"
                  required
                  value={branch.locality}
                  onChange={(e) => {
                    const copy = [...profile.branches];
                    copy[idx] = { ...branch, locality: e.target.value };
                    setProfile({ ...profile, branches: copy });
                  }}
                  className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
                  Postal Code
                </label>
                <input
                  type="text"
                  value={branch.postalCode}
                  onChange={(e) => {
                    const copy = [...profile.branches];
                    copy[idx] = { ...branch, postalCode: e.target.value };
                    setProfile({ ...profile, branches: copy });
                  }}
                  className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
                  Opening Hours
                </label>
                <input
                  type="text"
                  value={branch.openingHours || ""}
                  onChange={(e) => {
                    const copy = [...profile.branches];
                    copy[idx] = { ...branch, openingHours: e.target.value };
                    setProfile({ ...profile, branches: copy });
                  }}
                  placeholder="Mo-Sa 09:00-20:00"
                  className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
                  Google Business Profile URL (Verified)
                </label>
                <input
                  type="url"
                  value={branch.googleBusinessProfileUrl || ""}
                  onChange={(e) => {
                    const copy = [...profile.branches];
                    copy[idx] = {
                      ...branch,
                      googleBusinessProfileUrl: e.target.value,
                    };
                    setProfile({ ...profile, branches: copy });
                  }}
                  placeholder="https://g.page/..."
                  className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
                  Google Maps Directions URL
                </label>
                <input
                  type="url"
                  value={branch.googleMapsUrl || ""}
                  onChange={(e) => {
                    const copy = [...profile.branches];
                    copy[idx] = { ...branch, googleMapsUrl: e.target.value };
                    setProfile({ ...profile, branches: copy });
                  }}
                  className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
                    Verified Lat
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={branch.latitude ?? ""}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : undefined;
                      const copy = [...profile.branches];
                      copy[idx] = { ...branch, latitude: val };
                      setProfile({ ...profile, branches: copy });
                    }}
                    placeholder="Optional"
                    className="w-full bg-black border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-white/70 font-semibold block mb-1">
                    Verified Lng
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={branch.longitude ?? ""}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : undefined;
                      const copy = [...profile.branches];
                      copy[idx] = { ...branch, longitude: val };
                      setProfile({ ...profile, branches: copy });
                    }}
                    placeholder="Optional"
                    className="w-full bg-black border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </form>

      {/* Off-Site Local SEO Manual Action Checklist */}
      <div className="p-6 rounded-2xl bg-zinc-950 border border-gold/30 space-y-4">
        <span className="text-xs font-bold uppercase tracking-wider text-gold block">
          Local SEO Off-Site Action Plan (Manual Verification Required)
        </span>
        <p className="text-xs text-white/70 leading-relaxed">
          Website edits improve on-site relevance and Schema markup, but Google Maps (Local 3-Pack) visibility cannot be controlled through code alone. Complete these manual steps externally:
        </p>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-white/80">
          {[
            "Claim & verify both Google Business Profiles (Ram Mohan Rd, Kozhikode & Chungam, Thamarassery).",
            "Set primary category to 'Travel agency' and secondary categories ('Tour operator', 'Airline ticket agency').",
            "Keep Name, Address & Phone (NAP) identical across GBP, Justdial, Sulekha, and this website.",
            "Upload authentic office exterior, team, and destination trip photos to Google Business Profile.",
            "Invite real satisfied travellers to share honest reviews — never automate or fabricate reviews.",
            "Reply naturally to every customer review and keep holiday hours updated on GBP.",
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-2 p-3 rounded-xl bg-black/50 border border-white/5">
              <CheckCircle2 className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
