import { json } from "@/lib/api";
import { logAnalytics } from "@/lib/store/repo";

export const dynamic = "force-dynamic";

/**
 * Placeholder for a future payment integration. Point your checkout's webhook (or a Zapier step) here with
 * header  x-webhook-secret: <PURCHASE_WEBHOOK_SECRET>  and it will count a purchase_completed event.
 * No payment provider is connected yet, and no payment data is stored.
 */
export async function POST(req: Request) {
  const secret = process.env.PURCHASE_WEBHOOK_SECRET;
  if (!secret || req.headers.get("x-webhook-secret") !== secret) return json({ error: "unauthorized" }, 401);
  await logAnalytics("purchase_completed", null, {});
  return json({ ok: true });
}
