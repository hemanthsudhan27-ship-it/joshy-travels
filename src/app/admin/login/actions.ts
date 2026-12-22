'use server'

import { createClient } from '@/utils/supabase/server'
import { isAuthorizedAdminUser } from '@/lib/auth'
import { redirect } from 'next/navigation'

export async function login(formData: FormData) {
  let errorCode: string | null = null

  try {
    const supabase = await createClient()

    const rawEmail = formData.get('email')
    const rawPassword = formData.get('password')
    const email = typeof rawEmail === 'string' ? rawEmail.trim() : ''
    const password = typeof rawPassword === 'string' ? rawPassword.trim() : ''

    if (!email || !password || email.length > 254 || password.length > 256) {
      errorCode = 'missing_fields'
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        errorCode = 'invalid_credentials'
      } else if (!isAuthorizedAdminUser(data.user)) {
        await supabase.auth.signOut()
        errorCode = 'unauthorized'
      }
    }
  } catch {
    errorCode = 'service_unavailable'
  }

  if (errorCode) {
    redirect(`/admin/login?error=${errorCode}`)
  }

  redirect('/admin')
}

export async function logout() {
  try {
    const supabase = await createClient()
    await supabase.auth.signOut()
  } catch (err) {
    console.error('Logout error:', err)
  }
  redirect('/admin/login')
}
