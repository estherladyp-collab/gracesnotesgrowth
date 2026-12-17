import { json } from "@/lib/api";
import { isValidEmail } from "@/lib/security/validate";
import { rateLimit, clientIp } from "@/lib/security/ratelimit";
import { getLeadByEmail } from "@/lib/store/repo";
import { sendDeletionEmail } from "@/lib/email/flows";
import { emailConfigured } from "@/lib/email/provider";

export const dynamic = "force-dynamic";

/** Self-service erasure request. Always answers identically so it can't be used to discover who is on the list. */
export async function POST(req: Request) {
  if (!rateLimit(`dr:${clientIp(req)}`, 5, 3600_000)) return json({ error: "Too many requests." }, 429);
  const { email } = await req.json().catch(() => ({}));
  if (!isValidEmail(email)) return json({ error: "Please enter a valid email address." }, 400);
  const lead = await getLeadByEmail(email);
  if (lead && emailConfigured()) await sendDeletionEmail(lead);
  return json({ ok: true, emailConfigured: emailConfigured() });
}
