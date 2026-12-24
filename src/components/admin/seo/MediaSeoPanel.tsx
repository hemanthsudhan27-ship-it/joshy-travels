"use client";

import { useState } from "react";
import Image from "next/image";
import { Upload, Save, Plus, Trash2, Loader2 } from "lucide-react";
import type { MediaMetaItem, SeoSettingsData } from "@/types/seo";

interface MediaSeoPanelProps {
  settings: SeoSettingsData;
  onSaveSettings: (next: SeoSettingsData, msg: string) => Promise<void>;
  saving: boolean;
}

export default function MediaSeoPanel({
  settings,
  onSaveSettings,
  saving,
}: MediaSeoPanelProps) {
  const [mediaList, setMediaList] = useState<MediaMetaItem[]>(settings.media || []);
  const [uploading, setUploading] = useState(false);
  const [uploadFolder, setUploadFolder] = useState("destinations");

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", uploadFolder);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");

      const entry: MediaMetaItem = {
        url: json.url,
        alt: file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " "),
        caption: "",
        usedIn: [],
        updatedAt: new Date().toISOString(),
      };
      setMediaList([entry, ...mediaList]);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveSettings(
      { ...settings, media: mediaList },
      "Saved Media SEO alt texts, captions, and asset metadata."
    );
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-heading text-xl font-bold text-white">
            Media &amp; Image SEO
          </h3>
          <p className="text-xs text-white/60">
            Upload images and manage descriptive alt text, captions, dimensions, and page references. Leave alt empty only for decorative images.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value)}
            className="bg-zinc-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
          >
            <option value="destinations">destinations</option>
            <option value="packages">packages</option>
            <option value="gallery">gallery</option>
            <option value="services">services</option>
            <option value="about">about</option>
            <option value="uploads">uploads</option>
          </select>

          <label className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gold/40 text-gold text-xs font-semibold hover:bg-gold hover:text-black cursor-pointer">
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span>{uploading ? "Uploading..." : "Upload Image"}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleUpload}
            />
          </label>

          <button
            type="button"
            onClick={() =>
              setMediaList([
                { url: "/images/", alt: "", caption: "", usedIn: [] },
                ...mediaList,
              ])
            }
            className="min-h-[40px] inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-white/15 text-xs text-white/80 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Entry</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="min-h-[40px] inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gold text-black font-bold text-xs hover:bg-white cursor-pointer disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Save Media SEO</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {mediaList.map((item, idx) => (
          <div
            key={`${item.url}-${idx}`}
            className="p-5 rounded-2xl bg-zinc-950 border border-white/10 space-y-3"
          >
            <div className="flex gap-4 items-start">
              <div className="relative w-24 h-20 rounded-xl overflow-hidden bg-black border border-white/10 shrink-0">
                {item.url && item.url !== "/images/" && (
                  <Image
                    src={item.url}
                    alt={item.alt || "Media preview"}
                    fill
                    unoptimized
                    sizes="96px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-2">
                <input
                  type="text"
                  value={item.url}
                  onChange={(e) => {
                    const copy = [...mediaList];
                    copy[idx] = { ...item, url: e.target.value };
                    setMediaList(copy);
                  }}
                  placeholder="/images/..."
                  className="w-full bg-black border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white font-mono"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={item.width ?? ""}
                    onChange={(e) => {
                      const copy = [...mediaList];
                      copy[idx] = {
                        ...item,
                        width: e.target.value ? Number(e.target.value) : undefined,
                      };
                      setMediaList(copy);
                    }}
                    placeholder="Width px"
                    className="bg-black border border-white/15 rounded-lg px-2.5 py-1 text-xs text-white"
                  />
                  <input
                    type="number"
                    value={item.height ?? ""}
                    onChange={(e) => {
                      const copy = [...mediaList];
                      copy[idx] = {
                        ...item,
                        height: e.target.value ? Number(e.target.value) : undefined,
                      };
                      setMediaList(copy);
                    }}
                    placeholder="Height px"
                    className="bg-black border border-white/15 rounded-lg px-2.5 py-1 text-xs text-white"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setMediaList(mediaList.filter((_, i) => i !== idx))
                }
                className="text-red-400 hover:text-red-300 p-1 cursor-pointer"
                aria-label="Remove media metadata"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="text-[10px] uppercase tracking-wider text-white/60 block mb-1">
                Descriptive Alt Text
              </label>
              <input
                type="text"
                value={item.alt}
                onChange={(e) => {
                  const copy = [...mediaList];
                  copy[idx] = { ...item, alt: e.target.value };
                  setMediaList(copy);
                }}
                placeholder="Describe what the image actually depicts"
                className="w-full bg-black border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={item.caption || ""}
                onChange={(e) => {
                  const copy = [...mediaList];
                  copy[idx] = { ...item, caption: e.target.value };
                  setMediaList(copy);
                }}
                placeholder="Optional caption"
                className="bg-black border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={(item.usedIn || []).join(", ")}
                onChange={(e) => {
                  const copy = [...mediaList];
                  copy[idx] = {
                    ...item,
                    usedIn: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  };
                  setMediaList(copy);
                }}
                placeholder="Used on routes (e.g. /, /packages)"
                className="bg-black border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
        ))}
      </div>
    </form>
  );
}
