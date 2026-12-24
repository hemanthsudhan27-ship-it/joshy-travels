export const DEFAULT_SITE_URL = "https://joshytravels.com";
export const DEFAULT_SITE_NAME = "Joshy Tours & Travels LLP";
export const DEFAULT_SHORT_NAME = "Joshy Travels";
export const DEFAULT_OG_IMAGE = "/images/hero/hero-hd.jpg";

export function normalizeSiteUrl(rawUrl?: string): string {
  const candidate = (rawUrl || process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).trim();
  try {
    const parsed = new URL(candidate.startsWith("http") ? candidate : `https://${candidate}`);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return DEFAULT_SITE_URL;
    }
    return parsed.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export function getEnvSiteUrl(): string {
  return normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL);
}
