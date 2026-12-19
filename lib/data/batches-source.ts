import "server-only"

import { toCohort, type ApiBatch, type Cohort } from "./batches"

/**
 * The group batches, read from the LMS admin (Website › Batches) through its public endpoint
 * GET {LMS_BACKEND_URL}/api/v1/site/batches. Only published batches come back.
 *
 * Cached for an hour. When Vipin saves a batch, the LMS backend calls /api/revalidate, which clears this
 * cache at once, so the edit shows on the next page load. The hourly refresh is only the fallback (and
 * drops batches whose start date has passed).
 * When the endpoint cannot be reached, the last list this server read is used; with none, an empty list,
 * which the pages show as "no batches announced" with the interest list (never a made-up batch).
 */
const REVALIDATE_SECONDS = 3600
export const BATCHES_TAG = "site-batches"

declare global {
  var vgLastCohorts: Cohort[] | undefined
}

export async function getCohorts(): Promise<Cohort[]> {
  const base = process.env.LMS_BACKEND_URL?.replace(/\/+$/, "")
  if (!base) {
    console.warn("[batches] LMS_BACKEND_URL is not set; no batches are shown.")
    return globalThis.vgLastCohorts ?? []
  }
  try {
    const res = await fetch(`${base}/api/v1/site/batches`, {
      next: { revalidate: REVALIDATE_SECONDS, tags: [BATCHES_TAG] },
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const body = (await res.json()) as { data?: ApiBatch[] }
    if (!Array.isArray(body.data)) throw new Error("unexpected response")
    const list = body.data.map(toCohort).filter((c): c is Cohort => c !== null)
    globalThis.vgLastCohorts = list
    return list
  } catch (err) {
    console.error("[batches] Could not load batches from the LMS:", err instanceof Error ? err.message : err)
    return globalThis.vgLastCohorts ?? []
  }
}
