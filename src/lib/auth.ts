import type { User } from '@supabase/supabase-js'
import { createClient } from '@/utils/supabase/server'

export type AdminRole = 'admin' | 'super_admin'

export interface AuthenticatedAdmin {
  user: User
  role: AdminRole
}

export const ADMIN_NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, private',
} as const

/**
 * Determine whether a verified Supabase user is authorized to access CMS admin functions.
 * Uses only server-verified User fields (app_metadata, email_confirmed_at) and server env allowlists.
 * Never trusts client-editable user_metadata.
 */
export function isAuthorizedAdminUser(user: User | null | undefined): user is User {
  if (!user) return false
  if (user.is_anonymous) return false

  // Require confirmed email when email identity is used
  if (!user.email || !user.email_confirmed_at) {
    return false
  }

  // Enforce app_metadata.role if assigned on the Supabase account
  const appRole = user.app_metadata?.role
  if (appRole !== undefined && appRole !== null) {
    if (appRole !== 'admin' && appRole !== 'super_admin') {
      return false
    }
  }

  // Enforce server-side ADMIN_EMAILS allowlist when configured
  const rawAllowlist = process.env.ADMIN_EMAILS
  if (rawAllowlist && rawAllowlist.trim().length > 0) {
    const allowedEmails = rawAllowlist
      .split(',')
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean)

    if (allowedEmails.length > 0 && !allowedEmails.includes(user.email.toLowerCase())) {
      return false
    }
  }

  return true
}

/**
 * Independently verify the caller's identity via Supabase Auth server (`getUser()`)
 * and enforce CMS admin authorization.
 */
export async function getAuthenticatedAdmin(): Promise<AuthenticatedAdmin | null> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    if (error || !isAuthorizedAdminUser(user)) {
      return null
    }

    const role: AdminRole =
      user.app_metadata?.role === 'super_admin' ? 'super_admin' : 'admin'

    return { user, role }
  } catch {
    return null
  }
}

/**
 * Verify that state-changing requests originate from the same host (CSRF defense-in-depth).
 */
export function isSameOriginRequest(req: Request): boolean {
  const secFetchSite = req.headers.get('sec-fetch-site')
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'same-site' && secFetchSite !== 'none') {
    return false
  }

  const host = (req.headers.get('x-forwarded-host') || req.headers.get('host') || '').toLowerCase()
  const origin = req.headers.get('origin')
  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase()
      return Boolean(host) && originHost === host
    } catch {
      return false
    }
  }

  const referer = req.headers.get('referer')
  if (referer) {
    try {
      const refererHost = new URL(referer).host.toLowerCase()
      return Boolean(host) && refererHost === host
    } catch {
      return false
    }
  }

  return true
}
