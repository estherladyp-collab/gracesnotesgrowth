import { json } from "@/lib/api";
import { logAnalytics } from "@/lib/store/repo";
import { rateLimit, clientIp } from "@/lib/security/ratelimit";
import { cleanUtm } from "@/lib/security/validate";

export const dynamic = "force-dynamic";

const EVENT_NAMES = [
  "landing_page_view", "landing_cta_click", "quiz_start", "quiz_question_answered", "quiz_complete", "result_preview_view",
  "email_form_view", "report_requested", "marketing_consent_given", "marketing_double_optin_confirmed",
  "report_view", "product_cta_click", "guide_page_view", "purchase_completed",
] as const;

/** Anonymous funnel events. The browser only calls this after the visitor accepted analytics. No IP or user agent is stored. */
export async function POST(req: Request) {
  if (!rateLimit(`ev:${clientIp(req)}`, 120, 60_000)) return json({ ok: false }, 429);
  let b: any;
  try { b = await req.json(); } catch { return json({ ok: false }, 400); }
  if (!EVENT_NAMES.includes(b?.name) || typeof b.sessionId !== "string") return json({ ok: false }, 400);
  const p = b.props ?? {};
  const props = {
    q: Number.isInteger(p.q) ? p.q : undefined,
    result: typeof p.result === "string" ? p.result.slice(0, 40) : undefined,
    utm_source: cleanUtm(p.utm_source), utm_medium: cleanUtm(p.utm_medium),
    utm_campaign: cleanUtm(p.utm_campaign), utm_content: cleanUtm(p.utm_content),
    where: typeof p.where === "string" ? p.where.slice(0, 40) : undefined,
  };
  await logAnalytics(b.name, b.sessionId.slice(0, 64), props);
  return json({ ok: true });
}
