import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

import { BANNER_TAG } from "@/lib/data/banner-source";
import { BATCHES_TAG } from "@/lib/data/batches-source";

export const runtime = "nodejs";

/**
 * Called by the LMS backend right after Vipin saves a batch or the top banner, so the website shows the
 * change on the next page load instead of waiting for the hourly refresh.
 *
 *   POST /api/revalidate
 *   Authorization: Bearer <REVALIDATE_SECRET>
 *   { "tags": ["site-batches"] }   // or ["site-banner"]; no body = both
 *
 * Only these two tags can be cleared, so a leaked secret can do no more than make pages refetch.
 */
const KNOWN_TAGS = new Set([BATCHES_TAG, BANNER_TAG]);

/** Constant-time comparison; hashing first makes the lengths equal. */
function sameSecret(given: string, expected: string): boolean {
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || secret.length < 16) {
    return Response.json({ revalidated: false, message: "Revalidation is not configured." }, { status: 503 });
  }

  const auth = request.headers.get("authorization") ?? "";
  const given = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!given || !sameSecret(given, secret)) {
    return Response.json({ revalidated: false, message: "Unauthorized." }, { status: 401 });
  }

  let tags = [...KNOWN_TAGS];
  const text = await request.text();
  if (text.length > 1024) {
    return Response.json({ revalidated: false, message: "Body too large." }, { status: 413 });
  }
  if (text.trim()) {
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      return Response.json({ revalidated: false, message: "Malformed JSON." }, { status: 400 });
    }
    const asked = (body as { tags?: unknown })?.tags;
    if (!Array.isArray(asked) || asked.length === 0 || !asked.every((t) => typeof t === "string" && KNOWN_TAGS.has(t))) {
      return Response.json(
        { revalidated: false, message: `tags must be a list of: ${[...KNOWN_TAGS].join(", ")}` },
        { status: 400 },
      );
    }
    tags = [...new Set(asked as string[])];
  }

  // Expire now, so the next visitor gets the fresh data rather than one more stale view.
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: true, tags, now: Date.now() });
}
