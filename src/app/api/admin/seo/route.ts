import { NextResponse } from "next/server";
import {
  ADMIN_NO_STORE_HEADERS,
  getAuthenticatedAdmin,
  isSameOriginRequest,
} from "@/lib/auth";
import { readJsonData, saveJsonData } from "@/lib/github";
import { ValidationError } from "@/lib/validation";
import { validateSeoSettings } from "@/lib/seo/validation";
import { computeSeoOverviewMetrics } from "@/lib/seo/overview";
import { revalidateCmsContent } from "@/lib/cms/revalidate";
import defaultSeoSettings from "@/data/seo-settings.json";
import defaultBusinessProfile from "@/data/business-profile.json";
import defaultDestinations from "@/data/destinations.json";
import defaultPackages from "@/data/packages.json";
import defaultGuides from "@/data/guides.json";
import defaultFaqs from "@/data/faqs.json";
import defaultRedirects from "@/data/redirects.json";
import type {
  BusinessProfileData,
  FaqItem,
  RedirectRule,
  SeoSettingsData,
  TourPackage,
  TravelGuide,
} from "@/types/seo";
import type { DestinationGuide } from "@/types/destination";

const FILE_PATH = "src/data/seo-settings.json";

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: ADMIN_NO_STORE_HEADERS }
      );
    }

    const [
      settings,
      profile,
      destinations,
      packages,
      guides,
      faqs,
      redirects,
    ] = await Promise.all([
      readJsonData<SeoSettingsData>(
        FILE_PATH,
        defaultSeoSettings as SeoSettingsData
      ),
      readJsonData<BusinessProfileData>(
        "src/data/business-profile.json",
        defaultBusinessProfile as BusinessProfileData
      ),
      readJsonData<DestinationGuide[]>(
        "src/data/destinations.json",
        defaultDestinations as DestinationGuide[]
      ),
      readJsonData<TourPackage[]>(
        "src/data/packages.json",
        defaultPackages as TourPackage[]
      ),
      readJsonData<TravelGuide[]>(
        "src/data/guides.json",
        defaultGuides as TravelGuide[]
      ),
      readJsonData<FaqItem[]>("src/data/faqs.json", defaultFaqs as FaqItem[]),
      readJsonData<RedirectRule[]>(
        "src/data/redirects.json",
        defaultRedirects as RedirectRule[]
      ),
    ]);

    const overview = computeSeoOverviewMetrics({
      settings,
      profile,
      destinations,
      packages,
      guides,
      faqs,
      redirects,
    });

    return NextResponse.json(
      { data: settings, overview },
      { headers: ADMIN_NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Error reading SEO settings:", error);
    return NextResponse.json(
      { error: "Failed to load SEO settings" },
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

    const rawBody = await req.json();
    const current = await readJsonData<SeoSettingsData>(
      FILE_PATH,
      defaultSeoSettings as SeoSettingsData
    );
    const updated = validateSeoSettings(rawBody, current);

    await saveJsonData(
      FILE_PATH,
      updated,
      "admin(seo): update SEO settings, metadata, and media tags"
    );

    revalidateCmsContent(
      ["seo"],
      [
        "/",
        "/about",
        "/contact",
        "/services",
        "/destinations",
        "/packages",
        "/guides",
        "/reviews",
        "/gallery",
        "/robots.txt",
      ]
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
    console.error("Error saving SEO settings:", error);
    return NextResponse.json(
      { error: "Failed to save SEO settings" },
      { status: 500, headers: ADMIN_NO_STORE_HEADERS }
    );
  }
}
