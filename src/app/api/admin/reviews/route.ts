import { NextResponse } from 'next/server'
import { ADMIN_NO_STORE_HEADERS, getAuthenticatedAdmin, isSameOriginRequest } from '@/lib/auth'
import { readJsonData, saveJsonData } from '@/lib/github'
import { sanitizeCommitMessage, sanitizeString, validateReviewInput, ValidationError } from '@/lib/validation'
import { revalidateCmsContent } from '@/lib/cms/revalidate'
import defaultReviews from '@/data/reviews.json'

const FILE_PATH = 'src/data/reviews.json'

export interface ReviewItem {
  id: string
  author: string
  journey: string
  rating: number
  quote: string
  location?: string
  date?: string
  verified?: boolean
}

// GET all reviews
export async function GET() {
  try {
    const reviews = await readJsonData<ReviewItem[]>(FILE_PATH, defaultReviews as ReviewItem[])
    return NextResponse.json({ items: reviews })
  } catch (error) {
    console.error('Error fetching reviews:', error)
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 })
  }
}

// POST: Add new review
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
    const newReview = validateReviewInput(rawBody)

    const currentList = await readJsonData<ReviewItem[]>(FILE_PATH, defaultReviews as ReviewItem[])
    const updatedList = [newReview, ...currentList]
    await saveJsonData(
      FILE_PATH,
      updatedList,
      sanitizeCommitMessage(`admin(reviews): add review ${newReview.id}`)
    )
    revalidateCmsContent(['reviews'], ['/reviews'])

    return NextResponse.json({ success: true, item: newReview }, { headers: ADMIN_NO_STORE_HEADERS })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400, headers: ADMIN_NO_STORE_HEADERS })
    }
    console.error('Error adding review:', error)
    return NextResponse.json(
      { error: 'Failed to add review' },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    )
  }
}

// PUT: Update existing review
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
    const id = sanitizeString(rawBody?.id, 80)
    if (!id) {
      return NextResponse.json(
        { error: 'Review ID is required for update' },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      )
    }

    const currentList = await readJsonData<ReviewItem[]>(FILE_PATH, defaultReviews as ReviewItem[])
    const index = currentList.findIndex((r) => r.id === id)

    if (index === -1) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404, headers: ADMIN_NO_STORE_HEADERS })
    }

    const updatedItem = validateReviewInput(rawBody, currentList[index])
    currentList[index] = updatedItem
    await saveJsonData(
      FILE_PATH,
      currentList,
      sanitizeCommitMessage(`admin(reviews): update review ${updatedItem.id}`)
    )
    revalidateCmsContent(['reviews'], ['/reviews'])

    return NextResponse.json({ success: true, item: updatedItem }, { headers: ADMIN_NO_STORE_HEADERS })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400, headers: ADMIN_NO_STORE_HEADERS })
    }
    console.error('Error updating review:', error)
    return NextResponse.json(
      { error: 'Failed to update review' },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    )
  }
}

// DELETE: Delete review by ID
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

    if (!id) {
      return NextResponse.json({ error: 'Review ID is required' }, { status: 400, headers: ADMIN_NO_STORE_HEADERS })
    }

    const currentList = await readJsonData<ReviewItem[]>(FILE_PATH, defaultReviews as ReviewItem[])
    const filteredList = currentList.filter((r) => r.id !== id)

    if (filteredList.length === currentList.length) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404, headers: ADMIN_NO_STORE_HEADERS })
    }

    await saveJsonData(
      FILE_PATH,
      filteredList,
      sanitizeCommitMessage(`admin(reviews): delete review ${id}`)
    )
    revalidateCmsContent(['reviews'], ['/reviews'])
    return NextResponse.json(
      { success: true, message: 'Review deleted successfully' },
      { headers: ADMIN_NO_STORE_HEADERS }
    )
  } catch (error) {
    console.error('Error deleting review:', error)
    return NextResponse.json(
      { error: 'Failed to delete review' },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    )
  }
}
