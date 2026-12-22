'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import Image from 'next/image'
import type { GalleryItem } from '@/data/galleryData'

const CATEGORY_OPTIONS: { value: GalleryItem['category']; label: string }[] = [
  { value: 'europe', label: 'Alps & Europe' },
  { value: 'oceans', label: 'Oceans & Coastal' },
  { value: 'middle-east', label: 'Middle East & Wonders' },
  { value: 'stays', label: 'Luxury Stays' },
]

const ASPECT_OPTIONS: { value: GalleryItem['aspect']; label: string }[] = [
  { value: 'standard', label: 'Square (1:1)' },
  { value: 'tall', label: 'Tall Portrait (3:4)' },
  { value: 'wide', label: 'Wide Cinematic (16:10)' },
]

export default function GalleryTab() {
  const [items, setItems] = useState<GalleryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all')

  // Modal / Editor state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Form state
  const [formData, setFormData] = useState<GalleryItem>({
    id: '',
    title: 'Gallery Photo',
    location: '',
    category: 'europe',
    categoryLabel: 'Alps & Europe',
    image: '',
    aspect: 'standard',
    description: '',
    packageSlug: '',
  })

  const fetchGallery = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/gallery')
      const data = await res.json()
      if (res.ok && data.items) {
        setItems(data.items)
      } else {
        setMessage({ text: data.error || 'Failed to fetch gallery items', type: 'error' })
      }
    } catch {
      setMessage({ text: 'Error connecting to gallery API', type: 'error' })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    fetch('/api/admin/gallery')
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return
        if (ok && data.items) {
          setItems(data.items)
        } else {
          setMessage({ text: data.error || 'Failed to fetch gallery items', type: 'error' })
        }
      })
      .catch(() => {
        if (active) setMessage({ text: 'Error connecting to gallery API', type: 'error' })
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleOpenAdd = () => {
    setEditingItem(null)
    setFormData({
      id: `gallery-${Date.now()}`,
      title: 'Gallery Photo',
      location: '',
      category: 'europe',
      categoryLabel: 'Alps & Europe',
      image: '',
      aspect: 'standard',
      description: '',
      packageSlug: '',
    })
    setIsModalOpen(true)
  }

  const handleOpenEdit = (item: GalleryItem) => {
    setEditingItem(item)
    setFormData({ ...item })
    setIsModalOpen(true)
  }

  const handleCategoryChange = (cat: GalleryItem['category']) => {
    const match = CATEGORY_OPTIONS.find((c) => c.value === cat)
    setFormData((prev) => ({
      ...prev,
      category: cat,
      categoryLabel: match ? match.label : prev.categoryLabel,
    }))
  }

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const derivedTitle =
      file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ').trim() || 'Gallery Photo'

    // 1. Instant client preview
    const reader = new FileReader()
    reader.onload = async (event) => {
      const base64 = event.target?.result as string
      if (base64) {
        setFormData((prev) => ({
          ...prev,
          image: base64,
          title: prev.title && prev.title !== 'Gallery Photo' ? prev.title : derivedTitle,
        }))
        setMessage({ text: 'Photo selected and preview ready!', type: 'success' })
      }

      // 2. Background upload to GitHub
      setUploadingImage(true)
      try {
        const uploadData = new FormData()
        uploadData.append('file', file)
        uploadData.append('folder', 'public/images/gallery')

        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          body: uploadData,
        })
        const result = await res.json()

        if (res.ok && result.publicUrl) {
          setFormData((prev) => ({ ...prev, image: result.publicUrl }))
          setMessage({ text: 'Image uploaded and committed to GitHub', type: 'success' })
        } else if (!res.ok) {
          setMessage({ text: result.error || 'Image upload failed', type: 'error' })
        }
      } catch (err) {
        console.warn('Background upload notice:', err)
      } finally {
        setUploadingImage(false)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.image) {
      setMessage({ text: 'Photograph image is required', type: 'error' })
      return
    }

    setSaving(true)
    setMessage(null)

    try {
      const isEdit = !!editingItem
      const payload: GalleryItem = {
        ...formData,
        title: formData.title?.trim() || formData.categoryLabel || 'Gallery Photo',
      }
      const res = await fetch('/api/admin/gallery', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await res.json()

      if (res.ok) {
        setMessage({
          text: isEdit ? 'Photograph updated & committed to GitHub!' : 'New photograph added & committed to GitHub!',
          type: 'success',
        })
        setIsModalOpen(false)
        await fetchGallery()
      } else {
        setMessage({ text: result.error || 'Failed to save photograph', type: 'error' })
      }
    } catch {
      setMessage({ text: 'Network error saving photograph', type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteItem = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this photograph from the gallery?')) {
      return
    }

    setSaving(true)
    try {
      const res = await fetch(`/api/admin/gallery?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      })
      const result = await res.json()

      if (res.ok) {
        setMessage({ text: 'Photograph deleted & committed to GitHub', type: 'success' })
        await fetchGallery()
      } else {
        setMessage({ text: result.error || 'Failed to delete photograph', type: 'error' })
      }
    } catch {
      setMessage({ text: 'Network error deleting photograph', type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const filteredItems = items.filter(
    (item) => activeCategoryFilter === 'all' || item.category === activeCategoryFilter
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-2 border-[#FFD700] border-t-transparent rounded-full animate-spin" />
        <span className="ml-3 text-[#A3A3A3] font-sans text-sm tracking-widest uppercase">
          Loading Gallery Visuals...
        </span>
      </div>
    )
  }

  return (
    <div className="space-y-8 font-sans">
      {/* Tab Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-[#FFD700]">
            Visual Archive
          </span>
          <h2 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight uppercase font-syne mt-1">
            Visual Gallery <span className="text-[#FFD700]">({items.length})</span>
          </h2>
          <p className="text-xs text-[#A3A3A3] mt-1">
            Pinterest-style visual gallery — upload photographs, organize boards, and choose card aspect ratios.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#FFD700] text-black text-xs font-bold uppercase tracking-wider hover:bg-white transition-all shadow-[0_0_20px_rgba(255,215,0,0.2)] cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          Add Photograph
        </button>
      </div>

      {/* Alert Banner */}
      {message && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between text-xs tracking-wider uppercase font-semibold ${
            message.type === 'success'
              ? 'bg-[#FFD700]/10 border-[#FFD700]/30 text-[#FFD700]'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}
        >
          <span>{message.text}</span>
          <button type="button" onClick={() => setMessage(null)} className="text-current hover:opacity-70 cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* Category Filter Bar */}
      <div className="flex flex-wrap gap-2 bg-[#0A0A0A] p-4 rounded-2xl border border-white/5">
        <button
          type="button"
          onClick={() => setActiveCategoryFilter('all')}
          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
            activeCategoryFilter === 'all'
              ? 'bg-[#FFD700] text-black shadow-[0_0_15px_rgba(255,215,0,0.25)]'
              : 'bg-white/5 text-[#A3A3A3] hover:text-white border border-white/5'
          }`}
        >
          All Categories ({items.length})
        </button>
        {CATEGORY_OPTIONS.map((cat) => (
          <button
            type="button"
            key={cat.value}
            onClick={() => setActiveCategoryFilter(cat.value)}
            className={`min-h-[44px] sm:min-h-0 px-3 py-2 sm:py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeCategoryFilter === cat.value
                ? 'bg-[#FFD700] text-black shadow-[0_0_15px_rgba(255,215,0,0.25)]'
                : 'bg-white/5 text-[#A3A3A3] hover:text-white border border-white/5'
            }`}
          >
            {cat.label} ({items.filter((i) => i.category === cat.value).length})
          </button>
        ))}
      </div>

      {/* Pinterest-style Masonry Grid (no text on cards; hover actions only) */}
      <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 sm:gap-5">
        {filteredItems.map((item) => {
          const aspectClass =
            item.aspect === 'tall'
              ? 'aspect-[3/4]'
              : item.aspect === 'wide'
              ? 'aspect-[16/10]'
              : 'aspect-square'

          return (
            <div
              key={item.id}
              className={`group relative w-full mb-4 sm:mb-5 break-inside-avoid bg-[#0D0D0D] border border-white/10 rounded-2xl overflow-hidden hover:border-[#FFD700]/60 transition-all ${aspectClass}`}
            >
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.title || 'Gallery photograph'}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  unoptimized
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#737373] text-xs">
                  No Image Preview
                </div>
              )}

              {/* Action Overlay — always accessible on touchscreens, hover-revealed on desktop */}
              <div className="absolute inset-x-0 bottom-0 p-3 flex items-center justify-end gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity duration-200 bg-gradient-to-t from-black/80 via-black/35 to-transparent">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(item)}
                  className="min-h-[44px] sm:min-h-0 px-4 py-2 sm:px-3.5 sm:py-1.5 rounded-lg bg-black/85 border border-white/25 hover:bg-[#FFD700] hover:text-black hover:border-[#FFD700] text-[11px] font-semibold uppercase tracking-wider text-white transition-all cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteItem(item.id)}
                  disabled={saving}
                  className="min-h-[44px] sm:min-h-0 px-3.5 py-2 sm:px-3 sm:py-1.5 rounded-lg bg-red-950/90 border border-red-500/35 hover:bg-red-600 hover:text-white text-red-200 text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          )
        })}

        {filteredItems.length === 0 && (
          <div className="col-span-full py-16 text-center text-[#737373] bg-[#0A0A0A] rounded-2xl border border-white/5">
            <p className="text-sm">No photographs found in this category.</p>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-xl max-h-[calc(100dvh-1.5rem)] overflow-y-auto bg-[#0D0D0D] border border-white/20 rounded-2xl p-5 sm:p-6 lg:p-8 my-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h3 className="text-lg font-bold text-white uppercase tracking-wider font-syne">
                {editingItem ? 'Edit Photograph' : 'Add New Photograph'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-[#737373] hover:text-white text-lg font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="mt-6 space-y-5">
              {/* Image Preview & Upload */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#FFD700] mb-2">
                  Photograph Visual (Upload or URL) *
                </label>
                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <div className="relative w-full sm:w-44 h-36 bg-[#111] rounded-xl overflow-hidden border border-white/10 shrink-0">
                    {formData.image ? (
                      <Image
                        src={formData.image}
                        alt="Preview"
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[11px] text-[#737373]">
                        No Image Selected
                      </div>
                    )}
                  </div>
                  <div className="flex-1 space-y-2 w-full">
                    <input
                      type="text"
                      placeholder="e.g. /images/gallery/matterhorn.jpg or https://..."
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      className="w-full bg-[#111] text-base sm:text-xs text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#FFD700] focus:outline-none"
                    />
                    <div className="flex flex-col gap-1.5">
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleImageFileUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingImage}
                        className="w-fit px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer"
                      >
                        {uploadingImage ? 'Uploading & Committing...' : 'Upload Image File'}
                      </button>
                      <span className="text-[10px] text-[#737373]">
                        JPEG, PNG, WebP, or GIF (max 5 MB)
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Category, Aspect Ratio & Optional Destination Link */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3] mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => handleCategoryChange(e.target.value as GalleryItem['category'])}
                    className="w-full bg-[#111] text-base sm:text-xs text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#FFD700] focus:outline-none"
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value} className="bg-black">
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3] mb-1">
                    Aspect Ratio
                  </label>
                  <select
                    value={formData.aspect}
                    onChange={(e) =>
                      setFormData({ ...formData, aspect: e.target.value as GalleryItem['aspect'] })
                    }
                    className="w-full bg-[#111] text-base sm:text-xs text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#FFD700] focus:outline-none"
                  >
                    {ASPECT_OPTIONS.map((a) => (
                      <option key={a.value} value={a.value} className="bg-black">
                        {a.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#A3A3A3] mb-1">
                    Destination Slug (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. bali"
                    value={formData.packageSlug || ''}
                    onChange={(e) => setFormData({ ...formData, packageSlug: e.target.value })}
                    className="w-full bg-[#111] text-base sm:text-xs text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#FFD700] focus:outline-none"
                  />
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold uppercase tracking-wider text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="px-6 py-2 rounded-lg bg-[#FFD700] hover:bg-white text-black text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 shadow-[0_0_15px_rgba(255,215,0,0.2)] cursor-pointer"
                >
                  {saving ? 'Saving & Committing...' : editingItem ? 'Save Changes' : 'Add Photograph'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
