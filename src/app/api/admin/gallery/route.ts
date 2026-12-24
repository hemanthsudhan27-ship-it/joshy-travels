import { NextResponse } from 'next/server'
import { ADMIN_NO_STORE_HEADERS, getAuthenticatedAdmin, isSameOriginRequest } from '@/lib/auth'
import { readJsonData, saveJsonData, saveUploadedImage } from '@/lib/github'
import {
  sanitizeCommitMessage,
  sanitizeString,
  validateGalleryInput,
  ValidationError,
} from '@/lib/validation'
import { revalidateCmsContent } from '@/lib/cms/revalidate'
import defaultGallery from '@/data/gallery.json'
import type { GalleryItem } from '@/data/galleryData'

const FILE_PATH = 'src/data/gallery.json'

// GET all gallery items
export async function GET() {
  try {
    const items = await readJsonData<GalleryItem[]>(FILE_PATH, defaultGallery as GalleryItem[])
    return NextResponse.json({ items })
  } catch (error) {
    console.error('Error fetching gallery items:', error)
    return NextResponse.json({ error: 'Failed to fetch gallery items' }, { status: 500 })
  }
}

// POST: Add new gallery item (supports multipart form with image file OR json body)
export async function POST(req: Request) {
  try {
    if (!isSameOriginRequest(req)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: ADMIN_NO_STORE_HEADERS })
    }
    const admin = await getAuthenticatedAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: ADMIN_NO_STORE_HEADERS })
    }

    const contentType = req.headers.get('content-type') || ''
    let newItem: GalleryItem

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData()
      const file = formData.get('file') as File | null
      if (!file) {
        return NextResponse.json({ error: 'No image file provided' }, { status: 400, headers: ADMIN_NO_STORE_HEADERS })
      }

      const uploadRes = await saveUploadedImage('public/images/gallery', file, 'admin(gallery): upload image')
      newItem = validateGalleryInput({
        title: (formData.get('title') as string) || file.name.replace(/\.[^/.]+$/, ''),
        location: formData.get('location'),
        category: formData.get('category'),
        categoryLabel: formData.get('categoryLabel'),
        aspect: formData.get('aspect'),
        description: formData.get('description'),
        packageSlug: formData.get('packageSlug'),
        image: uploadRes.publicUrl,
      })
    } else {
      const rawBody = await req.json()
      newItem = validateGalleryInput(rawBody)
    }

    const currentList = await readJsonData<GalleryItem[]>(FILE_PATH, defaultGallery as GalleryItem[])
    const updatedList = [newItem, ...currentList]

    await saveJsonData(
      FILE_PATH,
      updatedList,
      sanitizeCommitMessage(`admin(gallery): add photograph ${newItem.id}`)
    )
    revalidateCmsContent(['gallery'], ['/gallery', '/'])
    return NextResponse.json({ success: true, item: newItem }, { headers: ADMIN_NO_STORE_HEADERS })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400, headers: ADMIN_NO_STORE_HEADERS })
    }
    console.error('Error adding gallery item:', error)
    return NextResponse.json(
      { error: 'Failed to add gallery item' },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    )
  }
}

// PUT: Update gallery item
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
      return NextResponse.json({ error: 'Gallery item ID is required' }, { status: 400, headers: ADMIN_NO_STORE_HEADERS })
    }

    const currentList = await readJsonData<GalleryItem[]>(FILE_PATH, defaultGallery as GalleryItem[])
    const index = currentList.findIndex((g) => g.id === id)

    if (index === -1) {
      return NextResponse.json({ error: 'Gallery item not found' }, { status: 404, headers: ADMIN_NO_STORE_HEADERS })
    }

    const updatedItem = validateGalleryInput(rawBody, currentList[index])
    currentList[index] = updatedItem
    await saveJsonData(
      FILE_PATH,
      currentList,
      sanitizeCommitMessage(`admin(gallery): update photograph ${updatedItem.id}`)
    )
    revalidateCmsContent(['gallery'], ['/gallery', '/'])

    return NextResponse.json({ success: true, item: updatedItem }, { headers: ADMIN_NO_STORE_HEADERS })
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400, headers: ADMIN_NO_STORE_HEADERS })
    }
    console.error('Error updating gallery item:', error)
    return NextResponse.json(
      { error: 'Failed to update gallery item' },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    )
  }
}

// DELETE: Delete gallery item by id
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
      return NextResponse.json({ error: 'Gallery item ID is required' }, { status: 400, headers: ADMIN_NO_STORE_HEADERS })
    }

    const currentList = await readJsonData<GalleryItem[]>(FILE_PATH, defaultGallery as GalleryItem[])
    const filteredList = currentList.filter((g) => g.id !== id)

    if (filteredList.length === currentList.length) {
      return NextResponse.json({ error: 'Gallery item not found' }, { status: 404, headers: ADMIN_NO_STORE_HEADERS })
    }

    await saveJsonData(
      FILE_PATH,
      filteredList,
      sanitizeCommitMessage(`admin(gallery): delete photograph ${id}`)
    )
    revalidateCmsContent(['gallery'], ['/gallery', '/'])
    return NextResponse.json(
      { success: true, message: 'Gallery item deleted successfully' },
      { headers: ADMIN_NO_STORE_HEADERS }
    )
  } catch (error) {
    console.error('Error deleting gallery item:', error)
    return NextResponse.json(
      { error: 'Failed to delete gallery item' },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    )
  }
}
