/**
 * Funnel metrics. EVERY metric states its numerator AND denominator, and what the denominator counts.
 * Visit-level steps come from consented, anonymous analytics events (distinct sessions).
 * Lead-level steps come from the database, which records every submission regardless of analytics consent.
 */
export interface MetricInput {
  events: { name: string; session_id: string | null }[];
  emailEvents: { lead_id: string; email_type: string; status: string }[];
  reportsCount: number; // reports created in period (DB)
  consentRequests: number; // marketing opt-ins requested (DB consent_log)
  doiConfirmed: number; // double opt-ins confirmed (DB consent_log)
}

export interface Metric {
  key: string;
  label: string;
  numerator: number;
  numeratorLabel: string;
  denominator: number;
  denominatorLabel: string;
  rate: number | null; // 0..1, null when denominator is 0 or the step isn't connected yet
  note?: string;
}

const sessions = (events: MetricInput["events"], name: string) =>
  new Set(events.filter((e) => e.name === name && e.session_id).map((e) => e.session_id!));

const intersect = (a: Set<string>, b: Set<string>) => [...a].filter((x) => b.has(x)).length;

function metric(key: string, label: string, n: number, nl: string, d: number, dl: string, note?: string): Metric {
  return { key, label, numerator: n, numeratorLabel: nl, denominator: d, denominatorLabel: dl, rate: d > 0 ? n / d : null, note };
}

export function computeFunnel(i: MetricInput): Metric[] {
  const landing = sessions(i.events, "landing_page_view");
  const started = sessions(i.events, "quiz_start");
  const completed = sessions(i.events, "quiz_complete");
  const requested = sessions(i.events, "report_requested");
  const reportViews = sessions(i.events, "report_view");
  const productClicks = sessions(i.events, "product_cta_click");
  const purchases = i.events.filter((e) => e.name === "purchase_completed").length;

  const sentEmails = new Set(i.emailEvents.filter((e) => e.status === "sent").map((e) => `${e.lead_id}|${e.email_type}`));
  const clicked = new Set(i.emailEvents.filter((e) => e.status === "clicked").map((e) => `${e.lead_id}|${e.email_type}`));
  const clickedOfSent = [...clicked].filter((k) => sentEmails.has(k)).length;

  const out: Metric[] = [
    metric("landing_to_start", "Landing page → quiz start", intersect(landing, started), "sessions that started the quiz", landing.size, "sessions that viewed the landing page", "Visitors who accepted analytics only."),
    metric("quiz_completion", "Quiz completion", intersect(started, completed), "sessions that finished the quiz", started.size, "sessions that started the quiz"),
    metric("complete_to_report", "Quiz completion → report request", intersect(completed, requested), "sessions that requested the report", completed.size, "sessions that completed the quiz", "This is a step rate, not visitor→lead conversion."),
    metric("optin_rate", "Marketing opt-in rate", i.consentRequests, "opt-ins requested", i.reportsCount, "reports requested (database)"),
    metric("doi_rate", "Double opt-in confirmation rate", i.doiConfirmed, "opt-ins confirmed by email link", i.consentRequests, "opt-ins requested"),
    metric("email_ctr", "Email click-through rate", clickedOfSent, "emails with at least one click", sentEmails.size, "emails handed to the email provider (sent)", "Counts distinct person+email, not repeat clicks."),
    metric("product_cta", "Product CTA click rate", intersect(reportViews, productClicks), "sessions that clicked a product CTA", reportViews.size, "sessions that viewed a report"),
  ];
  out.push(
    purchases > 0
      ? metric("purchase", "Purchase conversion", purchases, "purchases recorded", productClicks.size, "sessions that clicked a product CTA", "Webhook-reported purchases vs tracked CTA sessions.")
      : { ...metric("purchase", "Purchase conversion", 0, "purchases recorded", productClicks.size, "sessions that clicked a product CTA"), rate: null, note: "Not connected yet. Connect a checkout webhook (see README)." },
  );
  return out;
}
