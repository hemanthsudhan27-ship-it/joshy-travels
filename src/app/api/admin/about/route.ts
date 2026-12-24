import { NextResponse } from 'next/server'
import { ADMIN_NO_STORE_HEADERS, getAuthenticatedAdmin, isSameOriginRequest } from '@/lib/auth'
import { readJsonData, saveJsonData } from '@/lib/github'
import { validateAboutData, ValidationError } from '@/lib/validation'
import { revalidateCmsContent } from '@/lib/cms/revalidate'
import defaultAbout from '@/data/about.json'

const FILE_PATH = 'src/data/about.json'

export async function GET() {
  try {
    const data = await readJsonData(FILE_PATH, defaultAbout)
    return NextResponse.json({ data })
  } catch (error) {
    console.error('Error fetching about data:', error)
    return NextResponse.json({ error: 'Failed to fetch about data' }, { status: 500 })
  }
}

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
    const validatedBody = validateAboutData(rawBody)
    await saveJsonData(FILE_PATH, validatedBody, 'admin(about): update about page narrative and milestones')
    revalidateCmsContent(['about'], ['/about'])

    return NextResponse.json(
      { success: true, message: 'About page content successfully updated' },
      { headers: ADMIN_NO_STORE_HEADERS }
    )
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400, headers: ADMIN_NO_STORE_HEADERS })
    }
    console.error('Error updating about data:', error)
    return NextResponse.json(
      { error: 'Failed to update about content' },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    )
  }
}
