import { verifyToken } from "@/lib/security/tokens";
import { unsubscribe, getLead } from "@/lib/store/repo";
import { unsubscribeInAudience } from "@/lib/email/audience";
import { json } from "@/lib/api";

export const dynamic = "force-dynamic";

/** Works for the unsubscribe page button AND RFC 8058 one-click (mail clients POST here). Effective immediately. */
export async function POST(req: Request) {
  const t = new URL(req.url).searchParams.get("t");
  const leadId = verifyToken("unsub", t);
  if (!leadId) return json({ error: "This unsubscribe link is not valid." }, 400);
  const lead = await unsubscribe(leadId);
  if (!lead) return json({ error: "Not found." }, 404);
  const sync = await unsubscribeInAudience(lead.email);
  return json({ ok: true, audienceSynced: sync.ok });
}
