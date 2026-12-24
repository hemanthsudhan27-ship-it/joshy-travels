'use client'

import React, { useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import AdminHeader, { AdminTab } from '@/components/admin/AdminHeader'
import HomeTab from '@/components/admin/HomeTab'
import DestinationsTab from '@/components/admin/DestinationsTab'
import ReviewsTab from '@/components/admin/ReviewsTab'
import ServicesTab from '@/components/admin/ServicesTab'
import GalleryTab from '@/components/admin/GalleryTab'
import AboutTab from '@/components/admin/AboutTab'
import EnquiriesTab from '@/components/admin/EnquiriesTab'
import PackagesTab from '@/components/admin/PackagesTab'
import SeoManagerTab from '@/components/admin/SeoManagerTab'

const VALID_TABS: AdminTab[] = [
  'enquiries',
  'home',
  'destinations',
  'packages',
  'seo',
  'reviews',
  'services',
  'gallery',
  'about',
]

export default function AdminDashboardClient() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const tabParam = searchParams.get('tab') as AdminTab | null

  const resolvedTab: AdminTab =
    tabParam && VALID_TABS.includes(tabParam) ? tabParam : 'enquiries'

  const [selectedTab, setSelectedTab] = useState<AdminTab>(resolvedTab)
  const activeTab = tabParam && VALID_TABS.includes(tabParam) ? tabParam : selectedTab

  const handleTabChange = (tab: AdminTab) => {
    setSelectedTab(tab)
    router.replace(`/admin?tab=${tab}`, { scroll: false })
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans">
      <AdminHeader activeTab={activeTab} onTabChange={handleTabChange} />

      <main className="flex-1 max-w-[1500px] w-full mx-auto px-4 sm:px-8 py-8 lg:py-10">
        {activeTab === 'enquiries' && <EnquiriesTab />}
        {activeTab === 'home' && <HomeTab />}
        {activeTab === 'destinations' && <DestinationsTab />}
        {activeTab === 'packages' && <PackagesTab />}
        {activeTab === 'seo' && <SeoManagerTab />}
        {activeTab === 'reviews' && <ReviewsTab />}
        {activeTab === 'services' && <ServicesTab />}
        {activeTab === 'gallery' && <GalleryTab />}
        {activeTab === 'about' && <AboutTab />}
      </main>

      <footer className="border-t border-white/5 py-4 px-6 text-center text-[11px] text-[#737373] uppercase tracking-widest bg-zinc-950">
        Joshy Travels Console • Serverless Git-Backed CMS • Connected via GitHub REST API
      </footer>
    </div>
  )
}
