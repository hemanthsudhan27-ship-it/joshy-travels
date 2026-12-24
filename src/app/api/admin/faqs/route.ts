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
import { validateFaqInput } from "@/lib/seo/validation";
import { revalidateCmsContent } from "@/lib/cms/revalidate";
import defaultFaqs from "@/data/faqs.json";
import type { FaqItem } from "@/types/seo";

const FILE_PATH = "src/data/faqs.json";

export async function GET() {
  try {
    const [admin, faqs] = await Promise.all([
      getAuthenticatedAdmin(),
      readJsonData<FaqItem[]>(FILE_PATH, defaultFaqs as FaqItem[]),
    ]);

    const items = (admin ? faqs : faqs.filter((f) => f.active)).sort(
      (a, b) => a.order - b.order
    );

    return NextResponse.json(
      { items },
      admin ? { headers: ADMIN_NO_STORE_HEADERS } : undefined
    );
  } catch (error) {
    console.error("Error fetching FAQs:", error);
    return NextResponse.json(
      { error: "Failed to fetch FAQs" },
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
    const newFaq = validateFaqInput(rawBody);

    const current = await readJsonData<FaqItem[]>(
      FILE_PATH,
      defaultFaqs as FaqItem[]
    );
    const updated = [...current, newFaq];

    await saveJsonData(
      FILE_PATH,
      updated,
      sanitizeCommitMessage(`admin(faqs): add FAQ ${newFaq.id}`)
    );

    revalidateCmsContent(
      ["faqs"],
      ["/", "/contact", "/services", "/destinations", "/packages", "/guides"]
    );

    return NextResponse.json(
      { success: true, item: newFaq },
      { headers: ADMIN_NO_STORE_HEADERS }
    );
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }
    console.error("Error creating FAQ:", error);
    return NextResponse.json(
      { error: "Failed to create FAQ" },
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
    const current = await readJsonData<FaqItem[]>(
      FILE_PATH,
      defaultFaqs as FaqItem[]
    );

    // Support bulk reorder/replace OR single item update
    if (Array.isArray(rawBody.items)) {
      const updatedList = rawBody.items
        .slice(0, 100)
        .map((item, idx) =>
          validateFaqInput({
            ...(typeof item === "object" && item ? item : {}),
            order: idx + 1,
          })
        );
      await saveJsonData(
        FILE_PATH,
        updatedList,
        "admin(faqs): reorder or update FAQ list"
      );
      revalidateCmsContent(
        ["faqs"],
        ["/", "/contact", "/services", "/destinations", "/packages", "/guides"]
      );
      return NextResponse.json(
        { success: true, items: updatedList },
        { headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const id = sanitizeString(rawBody?.id, 80);
    if (!id) {
      return NextResponse.json(
        { error: "FAQ ID is required" },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const idx = current.findIndex((f) => f.id === id);
    if (idx === -1) {
      return NextResponse.json(
        { error: "FAQ not found" },
        { status: 404, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const updatedItem = validateFaqInput(rawBody, current[idx]);
    current[idx] = updatedItem;

    await saveJsonData(
      FILE_PATH,
      current,
      sanitizeCommitMessage(`admin(faqs): update FAQ ${id}`)
    );

    revalidateCmsContent(
      ["faqs"],
      ["/", "/contact", "/services", "/destinations", "/packages", "/guides"]
    );

    return NextResponse.json(
      { success: true, item: updatedItem },
      { headers: ADMIN_NO_STORE_HEADERS }
    );
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }
    console.error("Error updating FAQ:", error);
    return NextResponse.json(
      { error: "Failed to update FAQ" },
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
        { error: "FAQ ID is required" },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const current = await readJsonData<FaqItem[]>(
      FILE_PATH,
      defaultFaqs as FaqItem[]
    );
    const filtered = current.filter((f) => f.id !== id);
    if (filtered.length === current.length) {
      return NextResponse.json(
        { error: "FAQ not found" },
        { status: 404, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    await saveJsonData(
      FILE_PATH,
      filtered,
      sanitizeCommitMessage(`admin(faqs): delete FAQ ${id}`)
    );

    revalidateCmsContent(
      ["faqs"],
      ["/", "/contact", "/services", "/destinations", "/packages", "/guides"]
    );

    return NextResponse.json(
      { success: true },
      { headers: ADMIN_NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Error deleting FAQ:", error);
    return NextResponse.json(
      { error: "Failed to delete FAQ" },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    );
  }
}
