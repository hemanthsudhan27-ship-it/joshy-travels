import { NextResponse } from 'next/server'
import { ADMIN_NO_STORE_HEADERS, getAuthenticatedAdmin, isSameOriginRequest } from '@/lib/auth'
import { readJsonData, saveJsonData } from '@/lib/github'
import { sanitizeCommitMessage, sanitizeString, validateEnquiryUpdate, ValidationError } from '@/lib/validation'
import defaultEnquiries from '@/data/enquiries.json'
import type { Enquiry } from '@/types/enquiry'

const FILE_PATH = 'src/data/enquiries.json'

// GET all enquiries for Admin Dashboard
export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: ADMIN_NO_STORE_HEADERS })
    }

    const enquiries = await readJsonData<Enquiry[]>(FILE_PATH, defaultEnquiries as Enquiry[])
    return NextResponse.json({ enquiries }, { headers: ADMIN_NO_STORE_HEADERS })
  } catch (error) {
    console.error('Error fetching enquiries:', error)
    return NextResponse.json(
      { error: 'Failed to fetch enquiries' },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    )
  }
}

// PUT: Update an enquiry's status or notes
export async function PUT(req: Request) {
  try {
    if (!isSameOriginRequest(req)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: ADMIN_NO_STORE_HEADERS })
    }
    const admin = await getAuthenticatedAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: ADMIN_NO_STORE_HEADERS })
    }

    const rawBody = await req.json()
    const { id, status, notes } = validateEnquiryUpdate(rawBody)

    const currentList = await readJsonData<Enquiry[]>(FILE_PATH, defaultEnquiries as Enquiry[])
    const index = currentList.findIndex((item) => item.id === id)

    if (index === -1) {
      return NextResponse.json({ error: 'Enquiry not found' }, { status: 404, headers: ADMIN_NO_STORE_HEADERS })
    }

    if (status) currentList[index].status = status
    if (notes !== undefined) currentList[index].notes = notes

    await saveJsonData(
      FILE_PATH,
      currentList,
      sanitizeCommitMessage(`admin(enquiry): update status of ${id} to ${currentList[index].status}`)
    )

    return NextResponse.json(
      { success: true, enquiry: currentList[index] },
      { headers: ADMIN_NO_STORE_HEADERS }
    )
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400, headers: ADMIN_NO_STORE_HEADERS })
    }
    console.error('Error updating enquiry:', error)
    return NextResponse.json(
      { error: 'Failed to update enquiry' },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    )
  }
}

// DELETE: Delete an enquiry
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
      return NextResponse.json({ error: 'Enquiry ID is required' }, { status: 400, headers: ADMIN_NO_STORE_HEADERS })
    }

    const currentList = await readJsonData<Enquiry[]>(FILE_PATH, defaultEnquiries as Enquiry[])
    const filteredList = currentList.filter((item) => item.id !== id)

    if (filteredList.length === currentList.length) {
      return NextResponse.json({ error: 'Enquiry not found' }, { status: 404, headers: ADMIN_NO_STORE_HEADERS })
    }

    await saveJsonData(
      FILE_PATH,
      filteredList,
      sanitizeCommitMessage(`admin(enquiry): delete enquiry record ${id}`)
    )

    return NextResponse.json(
      { success: true, message: 'Enquiry deleted successfully' },
      { headers: ADMIN_NO_STORE_HEADERS }
    )
  } catch (error) {
    console.error('Error deleting enquiry:', error)
    return NextResponse.json(
      { error: 'Failed to delete enquiry' },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    )
  }
}
