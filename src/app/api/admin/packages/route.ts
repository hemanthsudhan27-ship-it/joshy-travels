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
import { validateTourPackageInput } from "@/lib/seo/validation";
import { revalidateCmsContent } from "@/lib/cms/revalidate";
import { recordSlugChangeRedirect } from "@/lib/seo/redirects";
import defaultPackages from "@/data/packages.json";
import type { TourPackage } from "@/types/seo";

const FILE_PATH = "src/data/packages.json";

export async function GET() {
  try {
    const [admin, packages] = await Promise.all([
      getAuthenticatedAdmin(),
      readJsonData<TourPackage[]>(FILE_PATH, defaultPackages as TourPackage[]),
    ]);

    const items = admin ? packages : packages.filter((p) => p.published);
    return NextResponse.json(
      { items },
      admin ? { headers: ADMIN_NO_STORE_HEADERS } : undefined
    );
  } catch (error) {
    console.error("Error fetching tour packages:", error);
    return NextResponse.json(
      { error: "Failed to fetch tour packages" },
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
    const newPkg = validateTourPackageInput(rawBody);

    const current = await readJsonData<TourPackage[]>(
      FILE_PATH,
      defaultPackages as TourPackage[]
    );
    if (current.some((p) => p.slug === newPkg.slug || p.id === newPkg.id)) {
      return NextResponse.json(
        { error: "A package with this slug or ID already exists." },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const updated = [newPkg, ...current];
    await saveJsonData(
      FILE_PATH,
      updated,
      sanitizeCommitMessage(`admin(packages): create ${newPkg.slug}`)
    );

    revalidateCmsContent(
      ["packages", "destinations", "seo"],
      [
        "/packages",
        `/packages/${newPkg.slug}`,
        `/destinations/${newPkg.destinationSlug}`,
      ]
    );

    return NextResponse.json(
      { success: true, item: newPkg },
      { headers: ADMIN_NO_STORE_HEADERS }
    );
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }
    console.error("Error creating tour package:", error);
    return NextResponse.json(
      { error: "Failed to create tour package" },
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
        { error: "Package ID or slug is required" },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const current = await readJsonData<TourPackage[]>(
      FILE_PATH,
      defaultPackages as TourPackage[]
    );
    const idx = current.findIndex(
      (p) => (targetId && p.id === targetId) || (targetSlug && p.slug === targetSlug)
    );
    if (idx === -1) {
      return NextResponse.json(
        { error: "Package not found" },
        { status: 404, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const prevPkg = current[idx];
    const updatedPkg = validateTourPackageInput(rawBody, prevPkg);

    if (
      updatedPkg.slug !== prevPkg.slug &&
      current.some((p, i) => i !== idx && p.slug === updatedPkg.slug)
    ) {
      return NextResponse.json(
        { error: "Another package already uses this slug." },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    current[idx] = updatedPkg;
    await saveJsonData(
      FILE_PATH,
      current,
      sanitizeCommitMessage(`admin(packages): update ${updatedPkg.slug}`)
    );

    let createdRedirect = false;
    if (prevPkg.published && prevPkg.slug !== updatedPkg.slug) {
      createdRedirect = await recordSlugChangeRedirect(
        `/packages/${prevPkg.slug}`,
        `/packages/${updatedPkg.slug}`,
        `Package slug renamed (${prevPkg.slug} -> ${updatedPkg.slug})`
      );
    }

    revalidateCmsContent(
      ["packages", "destinations", "redirects", "seo"],
      [
        "/packages",
        `/packages/${prevPkg.slug}`,
        `/packages/${updatedPkg.slug}`,
        `/destinations/${prevPkg.destinationSlug}`,
        `/destinations/${updatedPkg.destinationSlug}`,
      ]
    );

    return NextResponse.json(
      { success: true, item: updatedPkg, createdRedirect },
      { headers: ADMIN_NO_STORE_HEADERS }
    );
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }
    console.error("Error updating tour package:", error);
    return NextResponse.json(
      { error: "Failed to update tour package" },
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
        { error: "Package ID is required" },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const current = await readJsonData<TourPackage[]>(
      FILE_PATH,
      defaultPackages as TourPackage[]
    );
    const deleted = current.find((p) => p.id === id);
    const filtered = current.filter((p) => p.id !== id);
    if (filtered.length === current.length) {
      return NextResponse.json(
        { error: "Package not found" },
        { status: 404, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    await saveJsonData(
      FILE_PATH,
      filtered,
      sanitizeCommitMessage(`admin(packages): delete ${id}`)
    );

    revalidateCmsContent(
      ["packages", "destinations", "seo"],
      [
        "/packages",
        deleted ? `/packages/${deleted.slug}` : "",
        deleted ? `/destinations/${deleted.destinationSlug}` : "",
      ]
    );

    return NextResponse.json(
      { success: true },
      { headers: ADMIN_NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Error deleting tour package:", error);
    return NextResponse.json(
      { error: "Failed to delete tour package" },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    );
  }
}
