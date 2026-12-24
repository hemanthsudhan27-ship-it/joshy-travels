import { normalizeSiteUrl } from "./config";

/**
 * Normalize a relative pathname: ensures leading slash, collapses repeated slashes,
 * strips query strings and hashes, and removes trailing slash (except "/").
 */
export function normalizeRoutePath(inputPath: string): string {
  const cleaned = (inputPath || "/").split(/[?#]/)[0].trim();
  if (!cleaned || cleaned === "/") return "/";
  const withLeading = cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
  const collapsed = withLeading.replace(/\/{2,}/g, "/");
  return collapsed.length > 1 ? collapsed.replace(/\/+$/, "") : collapsed;
}

/**
 * Build a clean absolute canonical URL. Uses explicit override only when it is
 * a safe relative path or HTTPS/HTTP URL on a valid host; otherwise falls back to path on siteUrl.
 */
export function buildCanonicalUrl(
  routePath: string,
  siteUrl?: string,
  overrideUrl?: string
): string {
  const baseOrigin = normalizeSiteUrl(siteUrl);

  if (overrideUrl && overrideUrl.trim()) {
    const trimmed = overrideUrl.trim();
    if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
      return `${baseOrigin}${normalizeRoutePath(trimmed)}`;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        const pathNorm = normalizeRoutePath(parsed.pathname);
        return pathNorm === "/" ? parsed.origin : `${parsed.origin}${pathNorm}`;
      }
    } catch {
      // Ignore invalid canonical overrides and fall back to routePath
    }
  }

  const normalized = normalizeRoutePath(routePath);
  return normalized === "/" ? baseOrigin : `${baseOrigin}${normalized}`;
}

/**
 * Convert an image path or URL to an absolute HTTPS URL suitable for OG/Twitter & JSON-LD.
 */
export function toAbsoluteAssetUrl(
  assetPath: string | undefined,
  siteUrl?: string,
  fallbackPath = "/images/hero/hero-hd.jpg"
): string {
  const baseOrigin = normalizeSiteUrl(siteUrl);
  const candidate = (assetPath || fallbackPath).trim();
  if (!candidate) {
    return `${baseOrigin}${fallbackPath}`;
  }
  if (candidate.startsWith("/") && !candidate.startsWith("//")) {
    return `${baseOrigin}${candidate}`;
  }
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    // Fall back
  }
  return `${baseOrigin}${fallbackPath}`;
}
