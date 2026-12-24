import type { Metadata } from "next";
import type { SeoOverrideFields, SeoSettingsData } from "@/types/seo";
import { DEFAULT_SITE_NAME } from "./config";
import { buildCanonicalUrl, toAbsoluteAssetUrl } from "./canonical";

export interface BuildMetadataInput {
  routePath: string;
  defaultTitle: string;
  defaultDescription: string;
  defaultImage?: string;
  overrides?: SeoOverrideFields;
  settings?: SeoSettingsData;
  ogType?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
}

export function buildPageMetadata({
  routePath,
  defaultTitle,
  defaultDescription,
  defaultImage,
  overrides,
  settings,
  ogType = "website",
  publishedTime,
  modifiedTime,
}: BuildMetadataInput): Metadata {
  const siteUrl = settings?.siteUrl;
  const siteName = settings?.siteName || DEFAULT_SITE_NAME;

  const title = overrides?.title?.trim() || defaultTitle;
  const description = overrides?.description?.trim() || defaultDescription;
  const canonical = buildCanonicalUrl(routePath, siteUrl, overrides?.canonicalUrl);

  const ogTitle = overrides?.ogTitle?.trim() || title;
  const ogDescription = overrides?.ogDescription?.trim() || description;
  const ogImage = toAbsoluteAssetUrl(
    overrides?.ogImage || defaultImage || settings?.defaultOgImage,
    siteUrl
  );

  const index = !(overrides?.noIndex ?? false);
  const follow = !(overrides?.noFollow ?? false);

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    robots: {
      index,
      follow,
      googleBot: {
        index,
        follow,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonical,
      siteName,
      type: ogType,
      locale: "en_IN",
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
      images: [
        {
          url: ogImage,
          alt: ogTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: [ogImage],
    },
  };
}
