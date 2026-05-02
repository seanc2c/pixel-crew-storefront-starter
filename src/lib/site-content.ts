import { createPublicClient } from "./supabase";
import type { SiteContentMap } from "./types";

let cache: { at: number; data: SiteContentMap } | null = null;
const TTL_MS = 60_000; // 1 min

export async function loadSiteContent(): Promise<SiteContentMap> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.data;
  try {
    const supabase = createPublicClient();
    const { data } = await supabase.from("site_content").select("key, value");
    const map: SiteContentMap = {};
    for (const row of data ?? []) {
      if (row.key) map[row.key] = row.value ?? "";
    }
    cache = { at: Date.now(), data: map };
    return map;
  } catch {
    // Supabase not configured yet — return empty so the site still renders.
    return {};
  }
}

/** Pull a content key with a fallback. */
export function getContent(map: SiteContentMap, key: string, fallback = ""): string {
  return map[key]?.trim() || fallback;
}
