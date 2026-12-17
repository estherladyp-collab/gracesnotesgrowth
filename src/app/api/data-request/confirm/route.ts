import { json } from "@/lib/api";
import { verifyToken } from "@/lib/security/tokens";
import { getLead, deleteLeadData } from "@/lib/store/repo";
import { forgetInAudience } from "@/lib/email/audience";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const leadId = verifyToken("delete", new URL(req.url).searchParams.get("t"));
  if (!leadId) return json({ error: "This link is invalid or has expired. Please submit a new request." }, 400);
  const lead = await getLead(leadId);
  if (!lead) return json({ ok: true, alreadyDeleted: true });
  const audience = await forgetInAudience(lead.email); // best effort; reported honestly
  await deleteLeadData(leadId);
  return json({ ok: true, audienceErased: audience.ok });
}
