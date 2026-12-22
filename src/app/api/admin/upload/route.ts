import { NextResponse } from 'next/server'
import { ADMIN_NO_STORE_HEADERS, getAuthenticatedAdmin, isSameOriginRequest } from '@/lib/auth'
import { normalizeUploadFolder, saveUploadedImage } from '@/lib/github'
import { ValidationError } from '@/lib/validation'

export async function POST(req: Request) {
  try {
    if (!isSameOriginRequest(req)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: ADMIN_NO_STORE_HEADERS })
    }
    const admin = await getAuthenticatedAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: ADMIN_NO_STORE_HEADERS })
    }

    const formData = await req.formData()
    const file = formData.get('file') as File | null
    const requestedFolder =
      (formData.get('folder') as string) ||
      (formData.get('subfolder') as string) ||
      'uploads'

    if (!file) {
      return NextResponse.json({ error: 'No image file provided' }, { status: 400, headers: ADMIN_NO_STORE_HEADERS })
    }

    const safeFolder = normalizeUploadFolder(requestedFolder)
    const result = await saveUploadedImage(safeFolder, file, 'admin: upload media')

    return NextResponse.json(
      {
        success: true,
        url: result.publicUrl,
        publicUrl: result.publicUrl,
        filePath: result.filePath,
        dataUrl: result.dataUrl,
        rawUrl: result.rawUrl,
      },
      { headers: ADMIN_NO_STORE_HEADERS }
    )
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400, headers: ADMIN_NO_STORE_HEADERS })
    }
    console.error('Error uploading image:', error)
    return NextResponse.json(
      { error: 'Image upload failed' },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    )
  }
}
