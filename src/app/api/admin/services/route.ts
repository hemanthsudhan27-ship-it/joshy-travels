import { NextResponse } from 'next/server'
import { ADMIN_NO_STORE_HEADERS, getAuthenticatedAdmin, isSameOriginRequest } from '@/lib/auth'
import { readJsonData, saveJsonData } from '@/lib/github'
import {
  sanitizeCommitMessage,
  sanitizeString,
  validateServiceItem,
  validateServicesData,
  ValidationError,
} from '@/lib/validation'
import { revalidateCmsContent } from '@/lib/cms/revalidate'
import defaultServices from '@/data/services.json'

const FILE_PATH = 'src/data/services.json'

interface ServicesData {
  hero: {
    overline: string
    titlePrefix: string
    titleAccent: string
    description: string
  }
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
  coreValues: Array<{
    number: string
    title: string
    description: string
  }>
}

// GET all services data
export async function GET() {
  try {
    const data = await readJsonData<ServicesData>(FILE_PATH, defaultServices as ServicesData)
    return NextResponse.json({ data })
  } catch (error) {
    console.error('Error fetching services:', error)
    return NextResponse.json({ error: 'Failed to fetch services' }, { status: 500 })
  }
}

// PUT: Update full services object or individual items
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
    const currentData = await readJsonData<ServicesData>(FILE_PATH, defaultServices as ServicesData)
    const updatedData = validateServicesData(rawBody, currentData)

    await saveJsonData(FILE_PATH, updatedData, 'admin(services): update services and core values')
    revalidateCmsContent(['services'], ['/services', '/'])
    return NextResponse.json({ success: true, data: updatedData }, { headers: ADMIN_NO_STORE_HEADERS })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400, headers: ADMIN_NO_STORE_HEADERS })
    }
    console.error('Error updating services:', error)
    return NextResponse.json(
      { error: 'Failed to update services' },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    )
  }
}

// POST: Add a new service item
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
    const currentData = await readJsonData<ServicesData>(FILE_PATH, defaultServices as ServicesData)
    const nextNumber = String(currentData.services.length + 1).padStart(2, '0')
    const newService = validateServiceItem(rawBody, nextNumber)

    currentData.services.push(newService)
    await saveJsonData(
      FILE_PATH,
      currentData,
      sanitizeCommitMessage(`admin(services): add service ${newService.id}`)
    )
    revalidateCmsContent(['services'], ['/services', '/'])

    return NextResponse.json({ success: true, item: newService }, { headers: ADMIN_NO_STORE_HEADERS })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400, headers: ADMIN_NO_STORE_HEADERS })
    }
    console.error('Error adding service:', error)
    return NextResponse.json(
      { error: 'Failed to add service' },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    )
  }
}

// DELETE: Delete a service by id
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
      return NextResponse.json({ error: 'Service ID is required' }, { status: 400, headers: ADMIN_NO_STORE_HEADERS })
    }

    const currentData = await readJsonData<ServicesData>(FILE_PATH, defaultServices as ServicesData)
    const filteredServices = currentData.services.filter((s) => s.id !== id)

    if (filteredServices.length === currentData.services.length) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404, headers: ADMIN_NO_STORE_HEADERS })
    }

    currentData.services = filteredServices
    await saveJsonData(
      FILE_PATH,
      currentData,
      sanitizeCommitMessage(`admin(services): delete service ${id}`)
    )
    revalidateCmsContent(['services'], ['/services', '/'])

    return NextResponse.json(
      { success: true, message: 'Service deleted successfully' },
      { headers: ADMIN_NO_STORE_HEADERS }
    )
  } catch (error) {
    console.error('Error deleting service:', error)
    return NextResponse.json(
      { error: 'Failed to delete service' },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    )
  }
}
