import { getBackend } from "@/lib/store/backend";
import { eventsSince, emailEventsSince } from "@/lib/store/repo";
import { computeFunnel } from "./metrics";

export async function loadFunnel(days: number) {
  const since = new Date(Date.now() - days * 86400000).toISOString();
  const db = getBackend();
  const [events, emailEvents, reports, consents] = await Promise.all([
    eventsSince(since),
    emailEventsSince(since),
    db.select("reports", { created_at: { gte: since } }),
    db.select("consent_log", { created_at: { gte: since } }),
  ]);
  return computeFunnel({
    events,
    emailEvents,
    reportsCount: reports.length,
    consentRequests: consents.filter((c) => c.type === "marketing_opt_in_requested").length,
    doiConfirmed: consents.filter((c) => c.type === "doi_confirmed").length,
  });
}
