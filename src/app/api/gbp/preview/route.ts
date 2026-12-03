import { getHours } from "@/lib/cms";
import { toGbpHours } from "@/lib/gbp";
import { nyNow } from "@/lib/hours";

// Dry run: shows what would be sent to Google Business Profile. Sends nothing.
// The hours are already public on the site, so this exposes nothing new.
export async function GET() {
  const hours = await getHours();
  if (!hours) {
    return Response.json(
      { error: "Opening hours are not available (missing or invalid in Sanity)." },
      { status: 503, headers: { "X-Robots-Tag": "noindex" } },
    );
  }
  const patch = toGbpHours(hours, nyNow().date);
  return Response.json(patch, { headers: { "X-Robots-Tag": "noindex" } });
}
