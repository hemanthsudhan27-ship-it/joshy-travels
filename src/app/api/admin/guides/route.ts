import { NextResponse } from "next/server";
import {
  ADMIN_NO_STORE_HEADERS,
  getAuthenticatedAdmin,
  isSameOriginRequest,
} from "@/lib/auth";
import { readJsonData, saveJsonData } from "@/lib/github";
import {
  sanitizeCommitMessage,
  sanitizeString,
  ValidationError,
} from "@/lib/validation";
import { validateTravelGuideInput } from "@/lib/seo/validation";
import { revalidateCmsContent } from "@/lib/cms/revalidate";
import { recordSlugChangeRedirect } from "@/lib/seo/redirects";
import defaultGuides from "@/data/guides.json";
import type { TravelGuide } from "@/types/seo";

const FILE_PATH = "src/data/guides.json";

export async function GET() {
  try {
    const [admin, guides] = await Promise.all([
      getAuthenticatedAdmin(),
      readJsonData<TravelGuide[]>(FILE_PATH, defaultGuides as TravelGuide[]),
    ]);

    const items = admin ? guides : guides.filter((g) => g.published);
    return NextResponse.json(
      { items },
      admin ? { headers: ADMIN_NO_STORE_HEADERS } : undefined
    );
  } catch (error) {
    console.error("Error fetching guides:", error);
    return NextResponse.json(
      { error: "Failed to fetch travel guides" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    if (!isSameOriginRequest(req)) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403, headers: ADMIN_NO_STORE_HEADERS }
      );
    }
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const rawBody = await req.json();
    const newGuide = validateTravelGuideInput(rawBody);

    const current = await readJsonData<TravelGuide[]>(
      FILE_PATH,
      defaultGuides as TravelGuide[]
    );
    if (current.some((g) => g.slug === newGuide.slug || g.id === newGuide.id)) {
      return NextResponse.json(
        { error: "A guide with this slug or ID already exists." },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const updated = [newGuide, ...current];
    await saveJsonData(
      FILE_PATH,
      updated,
      sanitizeCommitMessage(`admin(guides): create ${newGuide.slug}`)
    );

    revalidateCmsContent(
      ["guides", "destinations", "seo"],
      ["/guides", `/guides/${newGuide.slug}`]
    );

    return NextResponse.json(
      { success: true, item: newGuide },
      { headers: ADMIN_NO_STORE_HEADERS }
    );
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }
    console.error("Error creating guide:", error);
    return NextResponse.json(
      { error: "Failed to create travel guide" },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    );
  }
}

export async function PUT(req: Request) {
  try {
    if (!isSameOriginRequest(req)) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403, headers: ADMIN_NO_STORE_HEADERS }
      );
    }
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const rawBody = (await req.json()) as Record<string, unknown>;
    const targetId = sanitizeString(rawBody?.id, 80);
    const targetSlug = sanitizeString(rawBody?.slug, 100);
    if (!targetId && !targetSlug) {
      return NextResponse.json(
        { error: "Guide ID or slug is required" },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const current = await readJsonData<TravelGuide[]>(
      FILE_PATH,
      defaultGuides as TravelGuide[]
    );
    const idx = current.findIndex(
      (g) => (targetId && g.id === targetId) || (targetSlug && g.slug === targetSlug)
    );
    if (idx === -1) {
      return NextResponse.json(
        { error: "Guide not found" },
        { status: 404, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const prevGuide = current[idx];
    const updatedGuide = validateTravelGuideInput(rawBody, prevGuide);

    if (
      updatedGuide.slug !== prevGuide.slug &&
      current.some((g, i) => i !== idx && g.slug === updatedGuide.slug)
    ) {
      return NextResponse.json(
        { error: "Another guide already uses this slug." },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    current[idx] = updatedGuide;
    await saveJsonData(
      FILE_PATH,
      current,
      sanitizeCommitMessage(`admin(guides): update ${updatedGuide.slug}`)
    );

    let createdRedirect = false;
    if (prevGuide.published && prevGuide.slug !== updatedGuide.slug) {
      createdRedirect = await recordSlugChangeRedirect(
        `/guides/${prevGuide.slug}`,
        `/guides/${updatedGuide.slug}`,
        `Guide slug renamed (${prevGuide.slug} -> ${updatedGuide.slug})`
      );
    }

    revalidateCmsContent(
      ["guides", "destinations", "redirects", "seo"],
      ["/guides", `/guides/${prevGuide.slug}`, `/guides/${updatedGuide.slug}`]
    );

    return NextResponse.json(
      { success: true, item: updatedGuide, createdRedirect },
      { headers: ADMIN_NO_STORE_HEADERS }
    );
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }
    console.error("Error updating guide:", error);
    return NextResponse.json(
      { error: "Failed to update travel guide" },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    if (!isSameOriginRequest(req)) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403, headers: ADMIN_NO_STORE_HEADERS }
      );
    }
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = sanitizeString(searchParams.get("id"), 80);
    if (!id) {
      return NextResponse.json(
        { error: "Guide ID is required" },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const current = await readJsonData<TravelGuide[]>(
      FILE_PATH,
      defaultGuides as TravelGuide[]
    );
    const deleted = current.find((g) => g.id === id);
    const filtered = current.filter((g) => g.id !== id);
    if (filtered.length === current.length) {
      return NextResponse.json(
        { error: "Guide not found" },
        { status: 404, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    await saveJsonData(
      FILE_PATH,
      filtered,
      sanitizeCommitMessage(`admin(guides): delete ${id}`)
    );

    revalidateCmsContent(
      ["guides", "destinations", "seo"],
      ["/guides", deleted ? `/guides/${deleted.slug}` : ""]
    );

    return NextResponse.json(
      { success: true },
      { headers: ADMIN_NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Error deleting guide:", error);
    return NextResponse.json(
      { error: "Failed to delete guide" },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    );
  }
}
