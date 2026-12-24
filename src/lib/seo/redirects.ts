import { readJsonData, saveJsonData } from "@/lib/github";
import defaultRedirects from "@/data/redirects.json";
import { normalizeRoutePath } from "./canonical";
import { validateRedirectInput } from "./validation";
import type { RedirectRule } from "@/types/seo";

const FILE_PATH = "src/data/redirects.json";

export async function recordSlugChangeRedirect(
  oldPath: string,
  newPath: string,
  note?: string
): Promise<boolean> {
  const sourcePath = normalizeRoutePath(oldPath);
  const destinationPath = normalizeRoutePath(newPath);
  if (sourcePath === destinationPath) return false;

  const existing = await readJsonData<RedirectRule[]>(
    FILE_PATH,
    defaultRedirects as RedirectRule[]
  );

  // Update chains pointing to oldPath so we avoid multi-hop chains
  const updated = existing
    .filter((r) => r.sourcePath !== destinationPath)
    .map((r) =>
      r.destinationPath === sourcePath
        ? { ...r, destinationPath }
        : r
    );

  const duplicateIdx = updated.findIndex((r) => r.sourcePath === sourcePath);
  const rule = validateRedirectInput(
    {
      sourcePath,
      destinationPath,
      permanent: true,
      active: true,
      note: note || `Auto-created on slug rename (${sourcePath} -> ${destinationPath})`,
    },
    updated
  );

  if (duplicateIdx !== -1) {
    updated[duplicateIdx] = rule;
  } else {
    updated.unshift(rule);
  }

  await saveJsonData(
    FILE_PATH,
    updated,
    `seo(redirects): add redirect ${sourcePath} -> ${destinationPath}`
  );
  return true;
}

export function findMatchingRedirect(
  pathname: string,
  rules: RedirectRule[]
): RedirectRule | undefined {
  const normalized = normalizeRoutePath(pathname);
  return rules.find((r) => r.active && r.sourcePath === normalized);
}
