import "server-only"

import type { AnnouncementData } from "@/lib/feature-flags"

/**
 * The top banner, edited in the LMS admin (Website › Top banner) and read from
 * GET {LMS_BACKEND_URL}/api/v1/site/banner. Cached for an hour; saving it in the admin clears the cache
 * at once through /api/revalidate, like the batches.
 *
 * Returns the banner, null when Vipin turned it off, or undefined when the LMS cannot be reached
 * (then the caller uses config/feature-flags.json, so the bar never disappears because of an outage).
 */
type ApiBanner = {
  enabled: boolean
  source: "manual" | "cohorts"
  badge: string
  title: string
  message: string
  linkLabel: string
  linkHref: string
  dismissible: boolean
}

export const BANNER_TAG = "site-banner"

declare global {
  var vgLastBanner: AnnouncementData | null | undefined
}

/** Short stable hash, so a visitor who closed the bar sees it again once its text changes. */
function hash(s: string): string {
  let h = 5381
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

function toAnnouncement(b: ApiBanner): AnnouncementData | null {
  if (!b.enabled) return null
  const href = b.linkHref.startsWith("/") || b.linkHref.startsWith("https://") ? b.linkHref : undefined
  if (b.source === "cohorts") return { source: "cohorts", id: "", message: "", dismissible: b.dismissible }
  if (!b.message.trim()) return null
  return {
    source: "manual",
    id: `lms-${hash([b.badge, b.title, b.message, b.linkLabel, href].join("|"))}`,
    message: b.message,
    badge: b.badge || undefined,
    title: b.title || undefined,
    href,
    linkLabel: b.linkLabel || undefined,
    dismissible: b.dismissible,
  }
}

export async function getLmsBanner(): Promise<AnnouncementData | null | undefined> {
  const base = process.env.LMS_BACKEND_URL?.replace(/\/+$/, "")
  if (!base) return undefined
  try {
    const res = await fetch(`${base}/api/v1/site/banner`, {
      next: { revalidate: 3600, tags: [BANNER_TAG] },
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const body = (await res.json()) as { data?: ApiBanner }
    if (!body.data || typeof body.data.enabled !== "boolean") throw new Error("unexpected response")
    globalThis.vgLastBanner = toAnnouncement(body.data)
    return globalThis.vgLastBanner
  } catch (err) {
    console.error("[banner] Could not load the banner from the LMS:", err instanceof Error ? err.message : err)
    return globalThis.vgLastBanner
  }
}
