import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import { ADMIN_NO_STORE_HEADERS, isAuthorizedAdminUser } from '@/lib/auth'
import { normalizeRoutePath } from '@/lib/seo/canonical'
import type { RedirectRule } from '@/types/seo'

async function resolvePublicRedirect(pathname: string): Promise<RedirectRule | null> {
  if (
    pathname === '/' ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/seo') ||
    pathname.startsWith('/api') ||
    pathname === '/sitemap.xml' ||
    pathname === '/robots.txt'
  ) {
    return null
  }
  const normalized = normalizeRoutePath(pathname)

  try {
    const filePath = path.resolve(/*turbopackIgnore: true*/ process.cwd(), 'src/data', 'redirects.json')
    const raw = await fs.readFile(filePath, 'utf-8')
    const rules = JSON.parse(raw) as RedirectRule[]
    if (Array.isArray(rules) && rules.length > 0) {
      const matched = rules.find((r) => r.active && r.sourcePath === normalized)
      if (matched) return matched
    }
  } catch {
    // Ignore missing/invalid redirects.json
  }

  // Legacy compatibility: redirect /packages/<destination-slug> -> /destinations/<slug>
  // unless a published package claims that slug
  if (normalized.startsWith('/packages/')) {
    const slug = normalized.slice('/packages/'.length)
    if (slug && !slug.includes('/')) {
      try {
        const [pkgRaw, destRaw] = await Promise.all([
          fs.readFile(path.resolve(process.cwd(), 'src/data/packages.json'), 'utf-8'),
          fs.readFile(path.resolve(process.cwd(), 'src/data/destinations.json'), 'utf-8'),
        ])
        const pkgs = JSON.parse(pkgRaw) as Array<{ slug: string; published?: boolean }>
        const dests = JSON.parse(destRaw) as Array<{ slug: string; published?: boolean }>
        const hasPkg = pkgs.some((p) => p.slug === slug && p.published)
        const hasDest = dests.some((d) => d.slug === slug && d.published !== false)
        if (!hasPkg && hasDest) {
          return {
            id: `legacy-pkg-${slug}`,
            sourcePath: normalized,
            destinationPath: `/destinations/${slug}`,
            permanent: true,
            active: true,
            createdAt: '',
          }
        }
      } catch {
        // Ignore read error
      }
    }
  }

  return null
}

async function isUnpublishedDraftSlug(pathname: string): Promise<boolean> {
  const normalized = normalizeRoutePath(pathname)
  const checks: Array<{ prefix: string; fileName: string; defaultPub: boolean }> = [
    { prefix: '/destinations/', fileName: 'destinations.json', defaultPub: true },
    { prefix: '/packages/', fileName: 'packages.json', defaultPub: false },
    { prefix: '/guides/', fileName: 'guides.json', defaultPub: false },
  ]
  const match = checks.find((c) => normalized.startsWith(c.prefix))
  if (!match) return false

  const slug = normalized.slice(match.prefix.length)
  if (!slug || slug.includes('/')) return true

  try {
    const raw = await fs.readFile(path.resolve(/*turbopackIgnore: true*/ process.cwd(), 'src/data', match.fileName), 'utf-8')
    const items = JSON.parse(raw) as Array<{ slug: string; published?: boolean }>
    const found = items.find((i) => i.slug === slug)
    if (found) {
      const isPub = match.defaultPub ? found.published !== false : found.published === true
      return !isPub
    }
    // When running without remote GitHub backing, missing local slugs can immediately 404
    if (!process.env.GITHUB_PAT) {
      return true
    }
  } catch {
    // Ignore read error
  }
  return false
}

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const { pathname } = request.nextUrl
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/')
  const isSeoRoute = pathname === '/seo' || pathname.startsWith('/seo/')
  const isProtectedConsole = isAdminRoute || isSeoRoute
  const isLoginPage = pathname === '/admin/login'

  // Apply active SEO redirects and enforce true HTTP 404 on unpublished drafts
  if (!isProtectedConsole && !pathname.startsWith('/api')) {
    const redirectRule = await resolvePublicRedirect(pathname)
    if (redirectRule && redirectRule.destinationPath !== normalizeRoutePath(pathname)) {
      const targetUrl = request.nextUrl.clone()
      targetUrl.pathname = redirectRule.destinationPath
      targetUrl.search = ''
      return NextResponse.redirect(targetUrl, redirectRule.permanent ? 308 : 307)
    }

    if (await isUnpublishedDraftSlug(pathname)) {
      return NextResponse.rewrite(new URL('/_not-found', request.url), {
        status: 404,
      })
    }
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // If Supabase environment variables are missing on the host, protect console routes safely
  if (!supabaseUrl || !supabaseAnonKey) {
    if (isProtectedConsole && !isLoginPage) {
      const loginUrl = request.nextUrl.clone()
      loginUrl.pathname = '/admin/login'
      if (isSeoRoute) {
        loginUrl.searchParams.set('next', '/seo')
      }
      return NextResponse.redirect(loginUrl)
    }
    return supabaseResponse
  }

  try {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    })

    // Refresh auth token via Supabase Auth server verification
    const {
      data: { user },
    } = await supabase.auth.getUser()

    const authorizedAdmin = isAuthorizedAdminUser(user)

    // Redirect unauthenticated or unauthorized users away from protected /admin and /seo routes
    if (!authorizedAdmin && isProtectedConsole && !isLoginPage) {
      const loginUrl = request.nextUrl.clone()
      loginUrl.pathname = '/admin/login'
      if (isSeoRoute) {
        loginUrl.searchParams.set('next', '/seo')
      }
      if (user) {
        loginUrl.searchParams.set('error', 'unauthorized')
      }
      return NextResponse.redirect(loginUrl)
    }

    // Redirect authorized admins away from the login page
    if (authorizedAdmin && isLoginPage) {
      const nextParam = request.nextUrl.searchParams.get('next')
      const adminUrl = request.nextUrl.clone()
      adminUrl.pathname = nextParam === '/seo' ? '/seo' : '/admin'
      adminUrl.search = ''
      return NextResponse.redirect(adminUrl)
    }

    if (isProtectedConsole) {
      supabaseResponse.headers.set('Cache-Control', ADMIN_NO_STORE_HEADERS['Cache-Control'])
      supabaseResponse.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive')
    }

    return supabaseResponse
  } catch (error) {
    console.error('Proxy Supabase error:', error)
    if (isAdminRoute && !isLoginPage) {
      const loginUrl = request.nextUrl.clone()
      loginUrl.pathname = '/admin/login'
      return NextResponse.redirect(loginUrl)
    }
    return supabaseResponse
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images/ (public image files)
     */
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|images/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
