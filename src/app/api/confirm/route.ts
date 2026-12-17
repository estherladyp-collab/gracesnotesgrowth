import { verifyToken } from "@/lib/security/tokens";
import { confirmDoi } from "@/lib/store/repo";
import { addToAudience } from "@/lib/email/audience";
import { json } from "@/lib/api";

export const dynamic = "force-dynamic";

/** Double opt-in confirmation. POST-only so mail scanners that pre-open links cannot confirm on someone's behalf. */
export async function POST(req: Request) {
  const leadId = verifyToken("doi", new URL(req.url).searchParams.get("t"));
  if (!leadId) return json({ error: "This confirmation link is invalid or has expired. You can request a new one by taking the test again." }, 400);
  const res = await confirmDoi(leadId);
  if (!res) return json({ error: "We couldn't find this subscription." }, 404);
  let audience = null;
  if (res.firstTime) {
    audience = await addToAudience(res.lead.email, res.lead.first_name, { temperament: res.lead.primary_temperament });
  }
  return json({ ok: true, alreadyConfirmed: !res.firstTime, audienceSynced: audience?.ok ?? null });
}
