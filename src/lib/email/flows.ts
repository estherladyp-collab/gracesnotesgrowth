import { site } from "@/config/site";
import { getEmailProvider } from "./provider";
import { renderEmail } from "./templates";
import { NURTURE, nextDue } from "./sequence";
import { signToken } from "@/lib/security/tokens";
import { TEMPERAMENT_INFO } from "@/lib/content/temperaments";
import { resultHeadline, resultExplanation } from "@/lib/content/report";
import { interpretScores } from "@/lib/quiz/scoring";
import { hasEmail, logEmail, nurtureEligibleLeads, scoresOf, type Lead, type ReportRow } from "@/lib/store/repo";
import { getBackend } from "@/lib/store/backend";
import type { Temperament } from "@/lib/quiz/types";

export const unsubscribeUrl = (leadId: string) => `${site.url}/unsubscribe?t=${signToken("unsub", leadId)}`;
export const confirmUrl = (leadId: string) => `${site.url}/confirm?t=${signToken("doi", leadId, 7 * 86400)}`;
export const reportUrl = (token: string) => `${site.url}/report/${token}`;

/** Click-tracked link: /api/go?t=… logs the click then redirects to report or sales page. */
export function trackedUrl(leadId: string, emailType: string, dest: "report" | "guide", reportToken?: string) {
  return `${site.url}/api/go?t=${signToken("go", [leadId, emailType, dest, reportToken ?? ""].join("|"))}`;
}

async function deliver(lead: Lead, type: string, content: Parameters<typeof renderEmail>[0], marketing: boolean) {
  const provider = getEmailProvider();
  const { html, text } = renderEmail(content);
  const headers: Record<string, string> | undefined = marketing && content.unsubscribeUrl
    ? { "List-Unsubscribe": `<${content.unsubscribeUrl}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" }
    : undefined;
  if (!provider.delivers) {
    await logEmail(lead.id, type, "skipped", { provider: provider.name, error: "no email provider configured" });
    return { sent: false as const, reason: "no-provider" };
  }
  const r = await provider.send({ to: lead.email, subject: content.subject ?? "", html, text, headers });
  await logEmail(lead.id, type, r.ok ? "sent" : "failed", { provider: provider.name, messageId: r.messageId, error: r.error });
  return r.ok ? { sent: true as const } : { sent: false as const, reason: r.error ?? "failed" };
}

// renderEmail takes subject in content for convenience
type WithSubject = Parameters<typeof renderEmail>[0] & { subject: string };

/** EMAIL 1: transactional delivery of the report the person asked for. Contains no promotion. */
export async function sendReportEmail(lead: Lead, report: ReportRow) {
  const type = `report_${report.id}`; // idempotent per report: retries never double-send
  if (await hasEmail(lead.id, type)) return { sent: true as const, duplicate: true };
  const r = interpretScores(scoresOf(report));
  const t = TEMPERAMENT_INFO[r.primary];
  const content: WithSubject = {
    subject: "Your Grace Notes Temperament Report Is Ready",
    preheader: `Your result: ${resultHeadline(r)}`,
    heading: lead.first_name ? `${lead.first_name}, your report is ready` : "Your report is ready",
    paragraphs: [
      `Your result: ${resultHeadline(r)}.`,
      `${t.preview.line}`,
      resultExplanation(r),
      "Your full report covers your strengths, possible blind spots, confidence, work, money, relationships, and growth, plus three practical actions and a 7-day reflection challenge.",
      "Keep this email. The link is private to you, so please don't share it.",
    ],
    cta: { label: "OPEN MY FULL REPORT", url: trackedUrl(lead.id, "report", "report", report.token) },
    footerNote: "You're receiving this one-time email because you requested your report on Grace Notes. It is not a marketing email.",
  };
  return deliver(lead, type, content, false);
}

/** Double opt-in confirmation. Nothing marketing-related is sent until the link is clicked. */
export async function sendDoiEmail(lead: Lead) {
  const content: WithSubject = {
    subject: "Please confirm your Grace Notes subscription",
    preheader: "One click to confirm you'd like to hear from us.",
    heading: "Confirm your subscription",
    paragraphs: [
      lead.first_name ? `Hi ${lead.first_name},` : "Hi there,",
      "You asked to receive occasional personal growth tips, insights, and updates from Grace Notes. To make sure it was really you, please confirm below.",
      "If you didn't ask for this, simply ignore this email and you won't hear from us.",
    ],
    cta: { label: "YES, CONFIRM MY SUBSCRIPTION", url: confirmUrl(lead.id) },
    footerNote: "Your report is not affected either way.",
  };
  return deliver(lead, `doi_${Date.now()}`, content, false);
}

export async function sendDeletionEmail(lead: Lead) {
  const url = `${site.url}/data-request/confirm?t=${signToken("delete", lead.id, 2 * 3600)}`;
  const content: WithSubject = {
    subject: "Confirm deletion of your Grace Notes data",
    preheader: "This link is valid for two hours.",
    heading: "Confirm deletion of your data",
    paragraphs: [
      "We received a request to delete all data we hold for this email address (your quiz answers, results, reports and subscription records).",
      "If this was you, please confirm below. Deletion is permanent and your private report links will stop working.",
      "If it wasn't you, ignore this email and nothing will be deleted.",
    ],
    cta: { label: "DELETE MY DATA", url },
  };
  return deliver(lead, `deletion_${Date.now()}`, content, false);
}

export interface NurtureRunStats {
  eligible: number;
  sent: number;
  failed: number;
  skipped: number;
  note?: string;
}

/** Called daily by the cron endpoint. Safe to run any number of times: each email type is sent at most once per person. */
export async function runNurture(now = new Date()): Promise<NurtureRunStats> {
  const stats: NurtureRunStats = { eligible: 0, sent: 0, failed: 0, skipped: 0 };
  const provider = getEmailProvider();
  if (!provider.delivers) return { ...stats, note: "No email provider configured, so nothing was sent." };

  const leads = await nurtureEligibleLeads();
  stats.eligible = leads.length;
  const sentRows = (await getBackend().select("email_events", { status: "sent" })) as { lead_id: string; email_type: string }[];
  const sentBy = new Map<string, Set<string>>();
  for (const r of sentRows) (sentBy.get(r.lead_id) ?? sentBy.set(r.lead_id, new Set()).get(r.lead_id)!).add(r.email_type);

  for (const lead of leads) {
    const due = nextDue({ confirmedAt: new Date(lead.doi_confirmed_at!), now, sent: sentBy.get(lead.id) ?? new Set() });
    if (!due) { stats.skipped++; continue; }
    const latest = (await getBackend().select("reports", { lead_id: lead.id }, { order: { column: "created_at", desc: true }, limit: 1 }))[0] as ReportRow | undefined;
    const temperament = (latest?.primary_temperament ?? lead.primary_temperament) as Temperament;
    const body = due.build({
      firstName: lead.first_name,
      temperament,
      reportUrl: latest ? trackedUrl(lead.id, due.type, "report", latest.token) : site.url,
      guideUrl: trackedUrl(lead.id, due.type, "guide"),
    });
    const res = await deliver(lead, due.type, { ...body, subject: due.subject, unsubscribeUrl: unsubscribeUrl(lead.id) } as WithSubject, true);
    res.sent ? stats.sent++ : stats.failed++;
  }
  return stats;
}

export const NURTURE_TYPES = NURTURE.map((n) => n.type);
