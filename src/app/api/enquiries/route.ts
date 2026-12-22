import crypto from 'crypto'
import { NextResponse } from 'next/server'
import { isSameOriginRequest } from '@/lib/auth'
import { readJsonData, saveJsonData } from '@/lib/github'
import {
  checkRateLimit,
  getClientIp,
  validatePublicEnquiry,
  ValidationError,
} from '@/lib/validation'
import defaultEnquiries from '@/data/enquiries.json'
import type { Enquiry } from '@/types/enquiry'

const FILE_PATH = 'src/data/enquiries.json'
const ENQUIRY_RATE_LIMIT_MAX = 5
const ENQUIRY_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000 // 10 minutes

// Public POST endpoint to record a new client enquiry
export async function POST(request: Request) {
  try {
    if (!isSameOriginRequest(request)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const clientIp = getClientIp(request)
    const rateCheck = checkRateLimit(
      `enquiry:${clientIp}`,
      ENQUIRY_RATE_LIMIT_MAX,
      ENQUIRY_RATE_LIMIT_WINDOW_MS
    )
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: 'Too many enquiries submitted. Please try again shortly.' },
        {
          status: 429,
          headers: { 'Retry-After': String(rateCheck.retryAfterSeconds) },
        }
      )
    }

    const rawBody = await request.json()
    const validated = validatePublicEnquiry(rawBody)

    const newEnquiry: Enquiry = {
      id: `enq-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`,
      createdAt: new Date().toISOString(),
      name: validated.name,
      phone: validated.phone,
      email: validated.email,
      destination: validated.destination,
      destinationSlug: validated.destinationSlug,
      adults: validated.adults,
      children: validated.children,
      preferredDate: validated.preferredDate,
      message: validated.message,
      status: 'pending',
    }

    const currentList = await readJsonData<Enquiry[]>(FILE_PATH, defaultEnquiries as Enquiry[])
    const updatedList = [newEnquiry, ...currentList]

    // Avoid embedding client PII inside Git commit messages
    await saveJsonData(
      FILE_PATH,
      updatedList,
      `enquiry: record client enquiry ${newEnquiry.id}`
    )

    return NextResponse.json(
      {
        success: true,
        id: newEnquiry.id,
        referenceId: newEnquiry.id,
        message: 'Your enquiry has been successfully recorded.',
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    console.error('[ENQUIRY SUBMISSION ERROR]', error)
    return NextResponse.json(
      { error: 'Failed to record enquiry' },
      { status: 500 }
    )
  }
}
