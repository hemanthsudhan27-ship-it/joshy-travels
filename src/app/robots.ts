import type { MetadataRoute } from "next";
import { getSeoSettings } from "@/lib/cms/store";
import { normalizeSiteUrl } from "@/lib/seo/config";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSeoSettings();
  const baseUrl = normalizeSiteUrl(settings.siteUrl);

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/seo", "/seo/", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
