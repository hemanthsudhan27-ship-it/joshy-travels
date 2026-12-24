import { NextResponse } from 'next/server'
import { ADMIN_NO_STORE_HEADERS, getAuthenticatedAdmin, isSameOriginRequest } from '@/lib/auth'
import { readJsonData, saveJsonData } from '@/lib/github'
import { validateHomeData, ValidationError } from '@/lib/validation'
import { revalidateCmsContent } from '@/lib/cms/revalidate'
import defaultHome from '@/data/home.json'

const FILE_PATH = 'src/data/home.json'

export async function GET() {
  try {
    const data = await readJsonData(FILE_PATH, defaultHome)
    return NextResponse.json({ data })
  } catch (error) {
    console.error('Error fetching home data:', error)
    return NextResponse.json({ error: 'Failed to fetch home data' }, { status: 500 })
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
    const validatedBody = validateHomeData(rawBody)
    await saveJsonData(FILE_PATH, validatedBody, 'admin(home): update homepage titles and content')
    revalidateCmsContent(['home'], ['/'])

    return NextResponse.json(
      { success: true, message: 'Homepage content successfully updated' },
      { headers: ADMIN_NO_STORE_HEADERS }
    )
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400, headers: ADMIN_NO_STORE_HEADERS })
    }
    console.error('Error updating home data:', error)
    return NextResponse.json(
      { error: 'Failed to update home content' },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    )
  }
}
