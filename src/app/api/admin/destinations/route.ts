import { NextResponse } from 'next/server'
import { ADMIN_NO_STORE_HEADERS, getAuthenticatedAdmin, isSameOriginRequest } from '@/lib/auth'
import { readJsonData, saveJsonData } from '@/lib/github'
import { sanitizeCommitMessage, sanitizeString, validateDestinationInput, ValidationError } from '@/lib/validation'
import { revalidateCmsContent } from '@/lib/cms/revalidate'
import { recordSlugChangeRedirect } from '@/lib/seo/redirects'
import defaultDestinations from '@/data/destinations.json'
import type { DestinationGuide } from '@/data/destinationsData'

const FILE_PATH = 'src/data/destinations.json'

// GET destinations: returns all (including drafts) to authenticated admins; published only to public visitors
export async function GET() {
  try {
    const [admin, destinations] = await Promise.all([
      getAuthenticatedAdmin(),
      readJsonData<DestinationGuide[]>(FILE_PATH, defaultDestinations as DestinationGuide[]),
    ])

    const items = admin ? destinations : destinations.filter((d) => d.published !== false)
    return NextResponse.json(
      { items },
      admin ? { headers: ADMIN_NO_STORE_HEADERS } : undefined
    )
  } catch (error) {
    console.error('Error fetching destinations:', error)
    return NextResponse.json({ error: 'Failed to fetch destinations' }, { status: 500 })
  }
}

// POST: Add new destination guide
export async function POST(req: Request) {
  try {
    if (!isSameOriginRequest(req)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: ADMIN_NO_STORE_HEADERS })
    }
    const admin = await getAuthenticatedAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: ADMIN_NO_STORE_HEADERS })
    }

    const rawBody = await req.json()
    const newDest = validateDestinationInput(rawBody)

    const currentList = await readJsonData<DestinationGuide[]>(
      FILE_PATH,
      defaultDestinations as DestinationGuide[]
    )

    const existingIdx = currentList.findIndex(
      (d) => d.slug === newDest.slug || d.id === newDest.id
    )
    if (existingIdx !== -1) {
      return NextResponse.json(
        { error: 'A destination with this slug or ID already exists.' },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      )
    }

    const updatedList = [newDest, ...currentList]
    await saveJsonData(
      FILE_PATH,
      updatedList,
      sanitizeCommitMessage(`admin(destinations): add destination guide ${newDest.slug}`)
    )

    revalidateCmsContent(
      ['destinations', 'seo'],
      ['/', '/destinations', '/packages', `/destinations/${newDest.slug}`]
    )

    return NextResponse.json({ success: true, item: newDest }, { headers: ADMIN_NO_STORE_HEADERS })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400, headers: ADMIN_NO_STORE_HEADERS })
    }
    console.error('Error creating destination:', error)
    return NextResponse.json(
      { error: 'Failed to create destination' },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    )
  }
}

// PUT: Update existing destination guide
export async function PUT(req: Request) {
  try {
    if (!isSameOriginRequest(req)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: ADMIN_NO_STORE_HEADERS })
    }
    const admin = await getAuthenticatedAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: ADMIN_NO_STORE_HEADERS })
    }

    const rawBody: Record<string, unknown> = await req.json()
    const targetId = sanitizeString(rawBody?.id, 80)
    const targetSlug = sanitizeString(rawBody?.slug, 100)
    if (!targetId && !targetSlug) {
      return NextResponse.json(
        { error: 'Destination ID or Slug required for update' },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      )
    }

    const currentList = await readJsonData<DestinationGuide[]>(
      FILE_PATH,
      defaultDestinations as DestinationGuide[]
    )
    const index = currentList.findIndex(
      (d) => (targetId && d.id === targetId) || (targetSlug && d.slug === targetSlug)
    )

    if (index === -1) {
      return NextResponse.json({ error: 'Destination not found' }, { status: 404, headers: ADMIN_NO_STORE_HEADERS })
    }

    const prevItem = currentList[index]
    const updatedItem = validateDestinationInput(rawBody, prevItem)

    // Ensure updated slug doesn't collide with another destination
    if (
      updatedItem.slug !== prevItem.slug &&
      currentList.some((d, idx) => idx !== index && d.slug === updatedItem.slug)
    ) {
      return NextResponse.json(
        { error: 'Another destination already uses this slug.' },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      )
    }

    currentList[index] = updatedItem
    await saveJsonData(
      FILE_PATH,
      currentList,
      sanitizeCommitMessage(`admin(destinations): update destination guide ${updatedItem.slug}`)
    )

    let createdRedirect = false
    if (prevItem.published !== false && prevItem.slug !== updatedItem.slug) {
      createdRedirect = await recordSlugChangeRedirect(
        `/destinations/${prevItem.slug}`,
        `/destinations/${updatedItem.slug}`,
        `Destination slug renamed (${prevItem.slug} -> ${updatedItem.slug})`
      )
    }

    revalidateCmsContent(
      ['destinations', 'redirects', 'seo'],
      [
        '/',
        '/destinations',
        '/packages',
        `/destinations/${prevItem.slug}`,
        `/destinations/${updatedItem.slug}`,
      ]
    )

    return NextResponse.json(
      { success: true, item: updatedItem, createdRedirect },
      { headers: ADMIN_NO_STORE_HEADERS }
    )
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400, headers: ADMIN_NO_STORE_HEADERS })
    }
    console.error('Error updating destination:', error)
    return NextResponse.json(
      { error: 'Failed to update destination' },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    )
  }
}

// DELETE: Delete destination by ID or Slug
export async function DELETE(req: Request) {
  try {
    if (!isSameOriginRequest(req)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: ADMIN_NO_STORE_HEADERS })
    }
    const admin = await getAuthenticatedAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: ADMIN_NO_STORE_HEADERS })
    }

    const { searchParams } = new URL(req.url)
    const id = sanitizeString(searchParams.get('id'), 80)
    const slug = sanitizeString(searchParams.get('slug'), 100)

    if (!id && !slug) {
      return NextResponse.json(
        { error: 'Provide destination ID or Slug to delete' },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      )
    }

    const currentList = await readJsonData<DestinationGuide[]>(
      FILE_PATH,
      defaultDestinations as DestinationGuide[]
    )
    const deleted = currentList.find(
      (d) => (id && d.id === id) || (slug && d.slug === slug)
    )
    const filteredList = currentList.filter(
      (d) => (id ? d.id !== id : true) && (slug ? d.slug !== slug : true)
    )

    if (filteredList.length === currentList.length) {
      return NextResponse.json({ error: 'Destination not found' }, { status: 404, headers: ADMIN_NO_STORE_HEADERS })
    }

    await saveJsonData(
      FILE_PATH,
      filteredList,
      sanitizeCommitMessage(`admin(destinations): delete destination ${id || slug}`)
    )

    revalidateCmsContent(
      ['destinations', 'seo'],
      [
        '/',
        '/destinations',
        '/packages',
        deleted ? `/destinations/${deleted.slug}` : '',
      ]
    )

    return NextResponse.json(
      { success: true, message: 'Destination deleted successfully' },
      { headers: ADMIN_NO_STORE_HEADERS }
    )
  } catch (error) {
    console.error('Error deleting destination:', error)
    return NextResponse.json(
      { error: 'Failed to delete destination' },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    )
  }
}
