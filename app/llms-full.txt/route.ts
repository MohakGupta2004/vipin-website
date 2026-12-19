import { getCohorts } from "@/lib/data/batches-source"
import { buildLlmsFullTxt } from "@/lib/llms"

// Re-built hourly so class counts follow the LMS batches.
export const revalidate = 3600

export async function GET() {
  const cohorts = await getCohorts()
  return new Response(buildLlmsFullTxt(cohorts), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  })
}
