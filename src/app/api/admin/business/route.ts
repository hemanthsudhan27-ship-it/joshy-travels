import { NextResponse } from "next/server";
import {
  ADMIN_NO_STORE_HEADERS,
  getAuthenticatedAdmin,
  isSameOriginRequest,
} from "@/lib/auth";
import { readJsonData, saveJsonData } from "@/lib/github";
import { ValidationError } from "@/lib/validation";
import { validateBusinessProfile } from "@/lib/seo/validation";
import { revalidateCmsContent } from "@/lib/cms/revalidate";
import defaultBusinessProfile from "@/data/business-profile.json";
import type { BusinessProfileData } from "@/types/seo";

const FILE_PATH = "src/data/business-profile.json";

export async function GET() {
  try {
    const [admin, profile] = await Promise.all([
      getAuthenticatedAdmin(),
      readJsonData<BusinessProfileData>(
        FILE_PATH,
        defaultBusinessProfile as BusinessProfileData
      ),
    ]);

    // Public callers only see active branches; admins receive full branch records
    const data: BusinessProfileData = admin
      ? profile
      : {
          ...profile,
          branches: profile.branches.filter((b) => b.active),
        };

    return NextResponse.json(
      { data },
      admin ? { headers: ADMIN_NO_STORE_HEADERS } : undefined
    );
  } catch (error) {
    console.error("Error loading business profile:", error);
    return NextResponse.json(
      { error: "Failed to load business profile" },
      { status: 500 }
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

    const rawBody = await req.json();
    const current = await readJsonData<BusinessProfileData>(
      FILE_PATH,
      defaultBusinessProfile as BusinessProfileData
    );
    const updated = validateBusinessProfile(rawBody, current);

    await saveJsonData(
      FILE_PATH,
      updated,
      "admin(business): update business profile and branch locations"
    );

    revalidateCmsContent(
      ["business", "seo"],
      ["/", "/contact", "/about", "/services", "/destinations", "/packages"]
    );

    return NextResponse.json(
      { success: true, data: updated },
      { headers: ADMIN_NO_STORE_HEADERS }
    );
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: 400, headers: ADMIN_NO_STORE_HEADERS }
      );
    }
    console.error("Error updating business profile:", error);
    return NextResponse.json(
      { error: "Failed to update business profile" },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    );
  }
}
