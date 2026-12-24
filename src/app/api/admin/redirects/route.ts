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
import { validateRedirectInput } from "@/lib/seo/validation";
import { revalidateCmsContent } from "@/lib/cms/revalidate";
import defaultRedirects from "@/data/redirects.json";
import type { RedirectRule } from "@/types/seo";

const FILE_PATH = "src/data/redirects.json";

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const items = await readJsonData<RedirectRule[]>(
      FILE_PATH,
      defaultRedirects as RedirectRule[]
    );
    return NextResponse.json({ items }, { headers: ADMIN_NO_STORE_HEADERS });
  } catch (error) {
    console.error("Error fetching redirects:", error);
    return NextResponse.json(
      { error: "Failed to load redirects" },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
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
    const current = await readJsonData<RedirectRule[]>(
      FILE_PATH,
      defaultRedirects as RedirectRule[]
    );
    const rule = validateRedirectInput(rawBody, current);

    if (current.some((r) => r.sourcePath === rule.sourcePath)) {
      return NextResponse.json(
        { error: `A redirect rule for ${rule.sourcePath} already exists.` },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const updated = [rule, ...current];
    await saveJsonData(
      FILE_PATH,
      updated,
      sanitizeCommitMessage(`admin(redirects): add ${rule.sourcePath} -> ${rule.destinationPath}`)
    );

    revalidateCmsContent(["redirects"], []);
    return NextResponse.json(
      { success: true, item: rule },
      { headers: ADMIN_NO_STORE_HEADERS }
    );
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }
    console.error("Error adding redirect:", error);
    return NextResponse.json(
      { error: "Failed to add redirect rule" },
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
        { error: "Redirect ID is required" },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const current = await readJsonData<RedirectRule[]>(
      FILE_PATH,
      defaultRedirects as RedirectRule[]
    );
    const filtered = current.filter((r) => r.id !== id);
    if (filtered.length === current.length) {
      return NextResponse.json(
        { error: "Redirect rule not found" },
        { status: 404, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    await saveJsonData(
      FILE_PATH,
      filtered,
      sanitizeCommitMessage(`admin(redirects): delete redirect ${id}`)
    );

    revalidateCmsContent(["redirects"], []);
    return NextResponse.json(
      { success: true },
      { headers: ADMIN_NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Error deleting redirect:", error);
    return NextResponse.json(
      { error: "Failed to delete redirect rule" },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    );
  }
}
