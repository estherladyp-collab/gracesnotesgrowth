import { json } from "@/lib/api";
import { getLeadByEmail, deleteLeadData } from "@/lib/store/repo";
import { forgetInAudience } from "@/lib/email/audience";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { email } = await req.json().catch(() => ({}));
  if (!email) return json({ error: "email required" }, 400);
  const lead = await getLeadByEmail(email);
  if (!lead) return json({ error: "not found" }, 404);
  const audience = await forgetInAudience(lead.email);
  await deleteLeadData(lead.id);
  return json({ ok: true, audienceErased: audience.ok, audienceNote: audience.ok ? undefined : audience.error });
}
