import { revalidatePath, revalidateTag } from "next/cache";
import { CMS_TAGS } from "./store";

export type CmsTagKey = keyof typeof CMS_TAGS;

/**
 * Revalidate cache tags and public routes after an admin CMS update.
 * Uses `{ expire: 0 }` on tags so published/unpublished state updates take effect immediately.
 */
export function revalidateCmsContent(
  tagKeys: CmsTagKey[],
  paths: string[] = []
) {
  const uniqueTags = new Set(tagKeys.map((k) => CMS_TAGS[k]));
  for (const tag of uniqueTags) {
    revalidateTag(tag, { expire: 0 });
  }

  // Always refresh sitemap & root layout metadata when SEO/content changes
  revalidatePath("/sitemap.xml");
  revalidatePath("/", "layout");

  const uniquePaths = new Set(paths.filter(Boolean));
  for (const p of uniquePaths) {
    revalidatePath(p);
  }
}
