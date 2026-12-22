import React, { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getAuthenticatedAdmin } from '@/lib/auth'
import AdminDashboardClient from '@/components/admin/AdminDashboardClient'

async function AuthenticatedAdminGate() {
  const admin = await getAuthenticatedAdmin()
  if (!admin) {
    redirect('/admin/login')
  }

  return <AdminDashboardClient />
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#FFD700] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <AuthenticatedAdminGate />
    </Suspense>
  )
}
