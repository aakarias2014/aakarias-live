import { siteConfig } from "@/lib/site-config";

const DEFAULT_INDEXNOW_KEY = "aakarias2026indexnow8f4e9c1b2a7d";

export function getIndexNowKey(): string {
  return process.env.INDEXNOW_KEY || DEFAULT_INDEXNOW_KEY;
}

/**
 * Notify IndexNow (Bing, Yandex, Naver, Seznam, Yep) about updated URLs.
 * Fails gracefully so ISR revalidation never errors out if IndexNow is slow/unavailable.
 */
export async function pingIndexNow(paths: string[]): Promise<{ ok: boolean; status?: number; count: number }> {
  if (!paths.length) return { ok: true, count: 0 };

  const key = getIndexNowKey();
  const host = new URL(siteConfig.url).host;
  const uniqueUrls = Array.from(
    new Set(
      paths
        .filter((p) => p.startsWith("/") && !p.endsWith(".xml"))
        .map((p) => `${siteConfig.url}${p === "/" ? "" : p}`)
    )
  ).slice(0, 100);

  if (!uniqueUrls.length) return { ok: true, count: 0 };

  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host,
        key,
        keyLocation: `${siteConfig.url}/${key}.txt`,
        urlList: uniqueUrls,
      }),
      signal: AbortSignal.timeout(4000),
    });
    return { ok: res.ok, status: res.status, count: uniqueUrls.length };
  } catch (err) {
    console.warn("[IndexNow] Ping failed:", err);
    return { ok: false, count: uniqueUrls.length };
  }
}
