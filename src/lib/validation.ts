import type { DestinationCategory, DestinationGuide } from '@/types/destination'
import type { EnquiryStatus } from '@/types/enquiry'
import type { GalleryItem } from '@/data/galleryData'
import type { SeoOverrideFields } from '@/types/seo'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const ENQUIRY_STATUSES: ReadonlySet<EnquiryStatus> = new Set([
  'pending',
  'followed_up',
  'converted',
  'archived',
])

const DESTINATION_CATEGORIES: ReadonlySet<DestinationCategory> = new Set([
  'international',
  'domestic',
])

const GALLERY_CATEGORIES: ReadonlySet<GalleryItem['category']> = new Set([
  'all',
  'europe',
  'oceans',
  'middle-east',
  'stays',
])

const GALLERY_ASPECTS: ReadonlySet<GalleryItem['aspect']> = new Set([
  'standard',
  'tall',
  'wide',
])

export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function sanitizeString(
  value: unknown,
  maxLength = 500,
  fallback = ''
): string {
  if (typeof value !== 'string') return fallback
  return value.trim().slice(0, maxLength)
}

export function requireNonEmptyString(
  value: unknown,
  fieldName: string,
  maxLength = 500
): string {
  const cleaned = sanitizeString(value, maxLength)
  if (!cleaned) {
    throw new ValidationError(`${fieldName} is required.`)
  }
  return cleaned
}

export function sanitizeStringArray(
  value: unknown,
  maxItems = 30,
  maxItemLength = 1000
): string[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, maxItemLength))
    .filter(Boolean)
    .slice(0, maxItems)
}

/**
 * Strip CR/LF and control characters from Git commit messages to prevent log/commit forging.
 */
export function sanitizeCommitMessage(message: string, maxLength = 120): string {
  return message
    .replace(/[\r\n\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength)
}

/**
 * Allow only relative paths ('/...', not '//'), hash anchors ('#...'), or http(s) URLs.
 * Rejects javascript:, data:, vbscript:, file:, etc.
 */
export function sanitizeHref(value: unknown, fallback = '/'): string {
  if (typeof value !== 'string') return fallback
  const trimmed = value.trim().slice(0, 500)
  if (!trimmed) return fallback

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed
  }
  if (trimmed.startsWith('#')) {
    return trimmed
  }

  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString()
    }
  } catch {
    // Reject invalid or relative-without-slash schemes
  }

  return fallback
}

/**
 * Allow safe local image paths ('/images/...'), HTTPS URLs, or raster base64 data URLs.
 * Explicitly blocks SVG and HTML data URLs to prevent XSS.
 */
export function sanitizeImageSrc(value: unknown, fallback = ''): string {
  if (typeof value !== 'string') return fallback
  const trimmed = value.trim()
  if (!trimmed) return fallback

  if (
    trimmed.startsWith('/images/') &&
    !trimmed.includes('..') &&
    !trimmed.includes('\\') &&
    trimmed.length <= 500
  ) {
    return trimmed
  }

  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    // Cap inline data URLs to ~7 MB encoded (~5 MB binary)
    if (trimmed.length <= 7_000_000) {
      return trimmed
    }
    return fallback
  }

  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:' && trimmed.length <= 1000) {
      return parsed.toString()
    }
  } catch {
    // Invalid URL
  }

  return fallback
}

export function sanitizeSlug(value: unknown, fallbackSource = ''): string {
  const raw = typeof value === 'string' && value.trim() ? value : fallbackSource
  const normalized = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100)

  if (!normalized || !SLUG_REGEX.test(normalized)) {
    throw new ValidationError('Invalid slug format. Use lowercase letters, numbers, and hyphens.')
  }
  return normalized
}

export function sanitizeId(value: unknown, prefix: string): string {
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (/^[a-zA-Z0-9_-]{1,80}$/.test(trimmed)) {
      return trimmed
    }
  }
  return `${prefix}-${Date.now()}`
}

// ============================================================
// In-memory sliding-window rate limiter
// ============================================================
const rateLimitStore = new Map<string, number[]>()

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now()
  const cutoff = now - windowMs
  const existing = (rateLimitStore.get(key) || []).filter((ts) => ts > cutoff)

  if (existing.length >= maxRequests) {
    const oldest = existing[0] ?? now
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000))
    rateLimitStore.set(key, existing)
    return { allowed: false, retryAfterSeconds }
  }

  existing.push(now)
  rateLimitStore.set(key, existing)

  // Periodically prune stale buckets to bound memory usage
  if (rateLimitStore.size > 2000) {
    for (const [k, timestamps] of rateLimitStore.entries()) {
      const fresh = timestamps.filter((ts) => ts > cutoff)
      if (fresh.length === 0) {
        rateLimitStore.delete(k)
      } else {
        rateLimitStore.set(k, fresh)
      }
    }
  }

  return { allowed: true, retryAfterSeconds: 0 }
}

export function getClientIp(req: Request): string {
  const forwardedFor = req.headers.get('x-forwarded-for')
  if (forwardedFor) {
    const first = forwardedFor.split(',')[0]?.trim()
    if (first) return first.slice(0, 64)
  }
  const realIp = req.headers.get('x-real-ip')?.trim()
  if (realIp) return realIp.slice(0, 64)
  return 'unknown'
}

// ============================================================
// Domain Payload Validators (Eliminates Mass Assignment)
// ============================================================

export function validateHomeData(body: unknown) {
  if (!isPlainObject(body)) {
    throw new ValidationError('Invalid homepage payload.')
  }
  const { hero, serviceShortcuts, aboutSneak } = body
  if (!isPlainObject(hero) || !Array.isArray(serviceShortcuts) || !isPlainObject(aboutSneak)) {
    throw new ValidationError('Homepage payload requires hero, serviceShortcuts, and aboutSneak.')
  }

  return {
    hero: {
      overline: sanitizeString(hero.overline, 120),
      titleLine1: sanitizeString(hero.titleLine1, 80),
      titleLine2: sanitizeString(hero.titleLine2, 80),
      titleLine3: sanitizeString(hero.titleLine3, 80),
      buttonText: sanitizeString(hero.buttonText, 80),
      buttonHref: sanitizeHref(hero.buttonHref, '/destinations'),
    },
    serviceShortcuts: serviceShortcuts.slice(0, 8).map((item, idx) => {
      if (!isPlainObject(item)) {
        throw new ValidationError('Invalid service shortcut entry.')
      }
      return {
        id: sanitizeId(item.id, `shortcut-${idx + 1}`),
        title: sanitizeString(item.title, 80),
        subtitle: sanitizeString(item.subtitle, 120),
        icon: sanitizeString(item.icon, 40, 'Compass'),
      }
    }),
    aboutSneak: {
      overline: sanitizeString(aboutSneak.overline, 120),
      title: sanitizeString(aboutSneak.title, 120),
      paragraph: sanitizeString(aboutSneak.paragraph, 2000),
      buttonText: sanitizeString(aboutSneak.buttonText, 80),
      buttonHref: sanitizeHref(aboutSneak.buttonHref, '/about'),
      image: sanitizeImageSrc(aboutSneak.image, '/images/about/amalfi-hd.jpg'),
    },
  }
}

export function validateAboutData(body: unknown) {
  if (!isPlainObject(body)) {
    throw new ValidationError('Invalid about page payload.')
  }
  const { hero, story, journeyMilestones, coreValues, promise } = body
  if (
    !isPlainObject(hero) ||
    !isPlainObject(story) ||
    !Array.isArray(journeyMilestones) ||
    !Array.isArray(coreValues) ||
    !isPlainObject(promise)
  ) {
    throw new ValidationError('Invalid about page structure.')
  }

  return {
    hero: {
      overline: sanitizeString(hero.overline, 120),
      titlePrefix: sanitizeString(hero.titlePrefix, 120),
      titleAccent: sanitizeString(hero.titleAccent, 120),
      description: sanitizeString(hero.description, 1000),
      image: sanitizeImageSrc(hero.image, '/images/about/about-hero-hd.jpg'),
    },
    story: {
      overline: sanitizeString(story.overline, 120),
      titlePrefix: sanitizeString(story.titlePrefix, 120),
      titleAccent: sanitizeString(story.titleAccent, 120),
      paragraph1: sanitizeString(story.paragraph1, 2000),
      paragraph2: sanitizeString(story.paragraph2, 2000),
      image: sanitizeImageSrc(story.image, '/images/about/about-story-hd.jpg'),
    },
    journeyMilestones: journeyMilestones.slice(0, 20).map((m) => {
      if (!isPlainObject(m)) throw new ValidationError('Invalid milestone entry.')
      return {
        year: sanitizeString(m.year, 40),
        title: sanitizeString(m.title, 150),
        description: sanitizeString(m.description, 1000),
      }
    }),
    coreValues: coreValues.slice(0, 12).map((v) => {
      if (!isPlainObject(v)) throw new ValidationError('Invalid core value entry.')
      return {
        number: sanitizeString(v.number, 20),
        title: sanitizeString(v.title, 150),
        subtitle: sanitizeString(v.subtitle, 150),
        description: sanitizeString(v.description, 1000),
      }
    }),
    promise: {
      overline: sanitizeString(promise.overline, 120),
      titlePrefix: sanitizeString(promise.titlePrefix, 120),
      titleAccent: sanitizeString(promise.titleAccent, 120),
      description: sanitizeString(promise.description, 1000),
      buttonText: sanitizeString(promise.buttonText, 80),
      buttonHref: sanitizeHref(promise.buttonHref, '/destinations'),
      image: sanitizeImageSrc(promise.image, '/images/about/about-viaduct-hd.jpg'),
    },
  }
}

export function validateDestinationInput(
  body: unknown,
  existing?: DestinationGuide
): DestinationGuide {
  if (!isPlainObject(body)) {
    throw new ValidationError('Invalid destination payload.')
  }

  const name = existing
    ? sanitizeString(body.name, 120, existing.name)
    : requireNonEmptyString(body.name, 'Destination Name', 120)

  const slug = existing && !body.slug
    ? existing.slug
    : sanitizeSlug(body.slug, name)

  const rawCategory = body.category ?? existing?.category ?? 'international'
  const category: DestinationCategory =
    typeof rawCategory === 'string' && DESTINATION_CATEGORIES.has(rawCategory as DestinationCategory)
      ? (rawCategory as DestinationCategory)
      : 'international'

  const coverImage =
    sanitizeImageSrc(body.coverImage, existing?.coverImage || '/images/destinations/malaysia.jpg')

  const galleryImages = Array.isArray(body.galleryImages)
    ? body.galleryImages
        .map((img) => sanitizeImageSrc(img, ''))
        .filter(Boolean)
        .slice(0, 20)
    : existing?.galleryImages || []

  const now = new Date().toISOString()
  const rawSeo = isPlainObject(body.seo) ? body.seo : existing?.seo
  let seo: SeoOverrideFields | undefined
  if (rawSeo) {
    let canonicalUrl: string | undefined
    if (typeof rawSeo.canonicalUrl === 'string' && rawSeo.canonicalUrl.trim()) {
      const c = rawSeo.canonicalUrl.trim().slice(0, 500)
      if ((c.startsWith('/') && !c.startsWith('//')) || /^https?:\/\//i.test(c)) {
        canonicalUrl = sanitizeHref(c, '')
      }
    }
    seo = {
      title: sanitizeString(rawSeo.title, 140) || undefined,
      description: sanitizeString(rawSeo.description, 320) || undefined,
      primaryKeyword: sanitizeString(rawSeo.primaryKeyword, 120) || undefined,
      secondaryKeywords: Array.isArray(rawSeo.secondaryKeywords)
        ? sanitizeStringArray(rawSeo.secondaryKeywords, 15, 80)
        : existing?.seo?.secondaryKeywords || [],
      canonicalUrl: canonicalUrl || undefined,
      ogTitle: sanitizeString(rawSeo.ogTitle, 140) || undefined,
      ogDescription: sanitizeString(rawSeo.ogDescription, 320) || undefined,
      ogImage: sanitizeImageSrc(rawSeo.ogImage, '') || undefined,
      noIndex: typeof rawSeo.noIndex === 'boolean' ? rawSeo.noIndex : Boolean(existing?.seo?.noIndex),
      noFollow: typeof rawSeo.noFollow === 'boolean' ? rawSeo.noFollow : Boolean(existing?.seo?.noFollow),
      updatedAt: now,
    }
  }

  const attractions = Array.isArray(body.attractions)
    ? body.attractions.slice(0, 20).reduce<NonNullable<DestinationGuide['attractions']>>((acc, a) => {
        if (!isPlainObject(a)) return acc
        const attrName = sanitizeString(a.name, 140)
        const attrDesc = sanitizeString(a.description, 800)
        if (attrName && attrDesc) acc.push({ name: attrName, description: attrDesc })
        return acc
      }, [])
    : existing?.attractions

  const sampleItineraries = Array.isArray(body.sampleItineraries)
    ? body.sampleItineraries.slice(0, 12).reduce<NonNullable<DestinationGuide['sampleItineraries']>>((acc, it) => {
        if (!isPlainObject(it)) return acc
        const title = sanitizeString(it.title, 160)
        const duration = sanitizeString(it.duration, 80)
        const summary = sanitizeString(it.summary, 1200)
        if (title && summary) acc.push({ title, duration, summary })
        return acc
      }, [])
    : existing?.sampleItineraries

  const faqs = Array.isArray(body.faqs)
    ? body.faqs.slice(0, 20).reduce<NonNullable<DestinationGuide['faqs']>>((acc, f) => {
        if (!isPlainObject(f)) return acc
        const question = sanitizeString(f.question, 300)
        const answer = sanitizeString(f.answer, 2000)
        if (question && answer) acc.push({ question, answer })
        return acc
      }, [])
    : existing?.faqs

  return {
    id: existing ? existing.id : sanitizeId(body.id, 'dest'),
    slug,
    name,
    countryOrRegion: sanitizeString(body.countryOrRegion, 120, existing?.countryOrRegion || ''),
    stateOrRegion: sanitizeString(body.stateOrRegion, 120, existing?.stateOrRegion || '') || undefined,
    duration: sanitizeString(body.duration, 80, existing?.duration || ''),
    tagline: sanitizeString(body.tagline, 300, existing?.tagline || ''),
    category,
    categoryLabel:
      category === 'domestic' ? 'Domestic India Tours' : 'International Tours',
    coverImage,
    imageAlt: sanitizeString(body.imageAlt, 220, existing?.imageAlt || `${name} tour destination`) || undefined,
    galleryImages,
    introSummary: sanitizeString(body.introSummary, 1000, existing?.introSummary || ''),
    overviewParagraphs: Array.isArray(body.overviewParagraphs)
      ? sanitizeStringArray(body.overviewParagraphs, 20, 3000)
      : existing?.overviewParagraphs || [],
    whyVisitIntro: sanitizeString(body.whyVisitIntro, 1000, existing?.whyVisitIntro || ''),
    highlights: Array.isArray(body.highlights)
      ? sanitizeStringArray(body.highlights, 30, 300)
      : existing?.highlights || [],
    attractions,
    sampleItineraries,
    pickupAndDeparture:
      sanitizeString(body.pickupAndDeparture, 800, existing?.pickupAndDeparture || '') || undefined,
    travelTips: Array.isArray(body.travelTips)
      ? sanitizeStringArray(body.travelTips, 20, 500)
      : existing?.travelTips,
    bestTimeToVisit: sanitizeString(body.bestTimeToVisit, 500, existing?.bestTimeToVisit || ''),
    whyTravelWithUs: sanitizeString(body.whyTravelWithUs, 2000, existing?.whyTravelWithUs || ''),
    faqs,
    relatedDestinationSlugs: Array.isArray(body.relatedDestinationSlugs)
      ? sanitizeStringArray(body.relatedDestinationSlugs, 10, 100)
      : existing?.relatedDestinationSlugs,
    relatedPackageSlugs: Array.isArray(body.relatedPackageSlugs)
      ? sanitizeStringArray(body.relatedPackageSlugs, 10, 100)
      : existing?.relatedPackageSlugs,
    seo,
    featured: typeof body.featured === 'boolean' ? body.featured : Boolean(existing?.featured),
    published: typeof body.published === 'boolean' ? body.published : existing?.published !== false,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  }
}

export function validateGalleryInput(
  body: unknown,
  existing?: GalleryItem
): GalleryItem {
  if (!isPlainObject(body)) {
    throw new ValidationError('Invalid gallery payload.')
  }

  const title = sanitizeString(body.title, 150, existing?.title || 'Gallery Photo') || 'Gallery Photo'

  const image = sanitizeImageSrc(body.image, existing?.image || '')
  if (!image) {
    throw new ValidationError('A valid HTTPS, /images/, or raster image upload is required.')
  }

  const rawCategory = body.category ?? existing?.category ?? 'europe'
  const category: GalleryItem['category'] =
    typeof rawCategory === 'string' && GALLERY_CATEGORIES.has(rawCategory as GalleryItem['category'])
      ? (rawCategory as GalleryItem['category'])
      : 'europe'

  const rawAspect = body.aspect ?? existing?.aspect ?? 'standard'
  const aspect: GalleryItem['aspect'] =
    typeof rawAspect === 'string' && GALLERY_ASPECTS.has(rawAspect as GalleryItem['aspect'])
      ? (rawAspect as GalleryItem['aspect'])
      : 'standard'

  const rawPackageSlug = sanitizeString(body.packageSlug, 100, existing?.packageSlug || '')
  const packageSlug = rawPackageSlug && SLUG_REGEX.test(rawPackageSlug) ? rawPackageSlug : undefined

  return {
    id: existing ? existing.id : sanitizeId(body.id, 'gallery'),
    title,
    location: sanitizeString(body.location, 150, existing?.location || 'Curated Location'),
    category,
    categoryLabel: sanitizeString(body.categoryLabel, 80, existing?.categoryLabel || 'Alps & Europe'),
    image,
    aspect,
    description: sanitizeString(body.description, 1000, existing?.description || ''),
    packageSlug,
  }
}

export function validateReviewInput(
  body: unknown,
  existing?: {
    id: string
    author: string
    journey: string
    rating: number
    quote: string
    location?: string
    date?: string
    verified?: boolean
  }
) {
  if (!isPlainObject(body)) {
    throw new ValidationError('Invalid review payload.')
  }

  const author = existing
    ? sanitizeString(body.author, 120, existing.author)
    : requireNonEmptyString(body.author, 'Author', 120)

  const quote = existing
    ? sanitizeString(body.quote, 2000, existing.quote)
    : requireNonEmptyString(body.quote, 'Review quote', 2000)

  const rawRating = typeof body.rating === 'number' ? body.rating : existing?.rating ?? 5
  const rating = Math.min(5, Math.max(1, Math.round(rawRating)))

  return {
    id: existing ? existing.id : sanitizeId(body.id, 'review'),
    author,
    journey: sanitizeString(body.journey, 150, existing?.journey || 'Curated Journey'),
    rating,
    quote,
    location: sanitizeString(body.location, 120, existing?.location || 'Verified Client'),
    date: sanitizeString(
      body.date,
      60,
      existing?.date || new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })
    ),
    verified: typeof body.verified === 'boolean' ? body.verified : existing?.verified !== false,
  }
}

export function validateServiceItem(body: unknown, fallbackNumber = '01') {
  if (!isPlainObject(body)) {
    throw new ValidationError('Invalid service item.')
  }
  const title = requireNonEmptyString(body.title, 'Service title', 150)
  return {
    id: sanitizeId(body.id, 'svc'),
    number: sanitizeString(body.number, 20, fallbackNumber),
    title,
    category: sanitizeString(body.category, 80, 'Bespoke Services'),
    description: sanitizeString(body.description, 2000),
    highlights: sanitizeStringArray(body.highlights, 20, 300),
    image: sanitizeImageSrc(body.image, '/images/services/flight-hd.jpg'),
    slug: sanitizeSlug(body.slug, title),
  }
}

export function validateServicesData(
  body: unknown,
  currentData: {
    hero: { overline: string; titlePrefix: string; titleAccent: string; description: string }
    services: Array<{
      id: string
      number: string
      title: string
      category: string
      description: string
      highlights?: string[]
      image: string
      slug: string
    }>
    coreValues: Array<{ number: string; title: string; description: string }>
  }
) {
  if (!isPlainObject(body)) {
    throw new ValidationError('Invalid services payload.')
  }

  const hero = isPlainObject(body.hero)
    ? {
        overline: sanitizeString(body.hero.overline, 120, currentData.hero.overline),
        titlePrefix: sanitizeString(body.hero.titlePrefix, 120, currentData.hero.titlePrefix),
        titleAccent: sanitizeString(body.hero.titleAccent, 120, currentData.hero.titleAccent),
        description: sanitizeString(body.hero.description, 1000, currentData.hero.description),
      }
    : currentData.hero

  const services = Array.isArray(body.services)
    ? body.services.slice(0, 30).map((s, idx) =>
        validateServiceItem(s, String(idx + 1).padStart(2, '0'))
      )
    : currentData.services

  const coreValues = Array.isArray(body.coreValues)
    ? body.coreValues.slice(0, 12).map((v) => {
        if (!isPlainObject(v)) throw new ValidationError('Invalid core value entry.')
        return {
          number: sanitizeString(v.number, 20),
          title: sanitizeString(v.title, 150),
          description: sanitizeString(v.description, 1000),
        }
      })
    : currentData.coreValues

  return { hero, services, coreValues }
}

export function validateEnquiryUpdate(body: unknown): {
  id: string
  status?: EnquiryStatus
  notes?: string
} {
  if (!isPlainObject(body)) {
    throw new ValidationError('Invalid enquiry update payload.')
  }
  const id = requireNonEmptyString(body.id, 'Enquiry ID', 80)

  let status: EnquiryStatus | undefined
  if (body.status !== undefined) {
    if (typeof body.status !== 'string' || !ENQUIRY_STATUSES.has(body.status as EnquiryStatus)) {
      throw new ValidationError('Invalid enquiry status value.')
    }
    status = body.status as EnquiryStatus
  }

  const notes = body.notes !== undefined ? sanitizeString(body.notes, 2000) : undefined
  return { id, status, notes }
}

export function validatePublicEnquiry(body: unknown) {
  if (!isPlainObject(body)) {
    throw new ValidationError('Invalid enquiry payload.')
  }

  // Optional honeypot field for bot filtering
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    throw new ValidationError('Invalid submission.')
  }

  const name = requireNonEmptyString(body.name ?? body.fullName, 'Name', 120)
  const phone = requireNonEmptyString(body.phone, 'Phone number', 30)
  const phoneDigits = phone.replace(/[^\d]/g, '')
  if (phoneDigits.length < 7 || phoneDigits.length > 16) {
    throw new ValidationError('Please provide a valid phone number.')
  }

  const destination = requireNonEmptyString(
    body.destination ?? body.service,
    'Destination or service',
    150
  )

  const rawEmail = sanitizeString(body.email, 254)
  if (rawEmail && !EMAIL_REGEX.test(rawEmail)) {
    throw new ValidationError('Please provide a valid email address.')
  }

  const rawSlug = sanitizeString(body.destinationSlug ?? body.packageSlug, 100)
  const destinationSlug = rawSlug && SLUG_REGEX.test(rawSlug) ? rawSlug : undefined

  const adultsNum = Number.parseInt(String(body.adults ?? '2'), 10)
  const childrenNum = Number.parseInt(String(body.children ?? '0'), 10)

  return {
    name,
    phone,
    email: rawEmail || undefined,
    destination,
    destinationSlug,
    adults: Number.isFinite(adultsNum) ? String(Math.min(50, Math.max(1, adultsNum))) : '2',
    children: Number.isFinite(childrenNum) ? String(Math.min(50, Math.max(0, childrenNum))) : '0',
    preferredDate: sanitizeString(body.preferredDate ?? body.travelDates, 60),
    message: sanitizeString(body.message, 2000) || undefined,
  }
}
