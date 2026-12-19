import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { readJsonData, saveJsonData } from '@/lib/github'
import defaultDestinations from '@/data/destinations.json'
import type { DestinationGuide } from '@/data/destinationsData'

const FILE_PATH = 'src/data/destinations.json'

async function isAuthenticated(): Promise<boolean> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    return !!user
  } catch {
    return false
  }
}

// GET all destinations
export async function GET() {
  try {
    const destinations = await readJsonData<DestinationGuide[]>(
      FILE_PATH,
      defaultDestinations as DestinationGuide[]
    )
    return NextResponse.json({ items: destinations })
  } catch (error) {
    console.error('Error fetching destinations:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch destinations' },
      { status: 500 }
    )
  }
}

// POST: Add new destination guide
export async function POST(req: Request) {
  try {
    if (!(await isAuthenticated())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const newDest: DestinationGuide = await req.json()
    if (!newDest.name || !newDest.slug) {
      return NextResponse.json(
        { error: 'Destination Name and Slug are required' },
        { status: 400 }
      )
    }

    const currentList = await readJsonData<DestinationGuide[]>(
      FILE_PATH,
      defaultDestinations as DestinationGuide[]
    )

    if (!newDest.id) {
      newDest.id = `dest-${Date.now()}`
    }

    const existingIdx = currentList.findIndex(
      (d) => d.slug === newDest.slug || d.id === newDest.id
    )
    if (existingIdx !== -1) {
      return NextResponse.json(
        { error: 'A destination with this slug or ID already exists.' },
        { status: 400 }
      )
    }

    const updatedList = [newDest, ...currentList]
    await saveJsonData(
      FILE_PATH,
      updatedList,
      `admin(destinations): add destination guide ${newDest.name}`
    )

    return NextResponse.json({ success: true, item: newDest })
  } catch (error) {
    console.error('Error creating destination:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create destination' },
      { status: 500 }
    )
  }
}

// PUT: Update existing destination guide
export async function PUT(req: Request) {
  try {
    if (!(await isAuthenticated())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const updatedDest: DestinationGuide = await req.json()
    if (!updatedDest.id && !updatedDest.slug) {
      return NextResponse.json(
        { error: 'Destination ID or Slug required for update' },
        { status: 400 }
      )
    }

    const currentList = await readJsonData<DestinationGuide[]>(
      FILE_PATH,
      defaultDestinations as DestinationGuide[]
    )
    const index = currentList.findIndex(
      (d) => d.id === updatedDest.id || d.slug === updatedDest.slug
    )

    if (index === -1) {
      return NextResponse.json({ error: 'Destination not found' }, { status: 404 })
    }

    currentList[index] = { ...currentList[index], ...updatedDest }
    await saveJsonData(
      FILE_PATH,
      currentList,
      `admin(destinations): update destination guide ${updatedDest.name}`
    )

    return NextResponse.json({ success: true, item: currentList[index] })
  } catch (error) {
    console.error('Error updating destination:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update destination' },
      { status: 500 }
    )
  }
}

// DELETE: Delete destination by ID or Slug
export async function DELETE(req: Request) {
  try {
    if (!(await isAuthenticated())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    const slug = searchParams.get('slug')

    if (!id && !slug) {
      return NextResponse.json(
        { error: 'Provide destination ID or Slug to delete' },
        { status: 400 }
      )
    }

    const currentList = await readJsonData<DestinationGuide[]>(
      FILE_PATH,
      defaultDestinations as DestinationGuide[]
    )
    const filteredList = currentList.filter(
      (d) => (id ? d.id !== id : true) && (slug ? d.slug !== slug : true)
    )

    if (filteredList.length === currentList.length) {
      return NextResponse.json({ error: 'Destination not found' }, { status: 404 })
    }

    await saveJsonData(
      FILE_PATH,
      filteredList,
      `admin(destinations): delete destination ${id || slug}`
    )
    return NextResponse.json({
      success: true,
      message: 'Destination deleted successfully',
    })
  } catch (error) {
    console.error('Error deleting destination:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete destination' },
      { status: 500 }
    )
  }
}
