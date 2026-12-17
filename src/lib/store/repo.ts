import crypto from "node:crypto";
import { getBackend, UniqueViolation, type Row } from "./backend";
import type { AnswerKey, QuizResult, Scores } from "@/lib/quiz/types";
import { responseRows } from "@/lib/quiz/scoring";
import { REPORT_VERSION } from "@/lib/content/report";

const now = () => new Date().toISOString();
const id = () => crypto.randomUUID();
export const newToken = () => crypto.randomBytes(24).toString("base64url");

export type DoiStatus = "none" | "pending" | "confirmed";

export interface Lead {
  id: string;
  email: string;
  first_name: string | null;
  primary_temperament: string;
  secondary_temperament: string | null;
  result_kind: string;
  score_boss: number;
  score_vibe: number;
  score_deep: number;
  score_chill: number;
  quiz_completed_at: string;
  marketing_consent: boolean;
  consent_text: string | null;
  consent_at: string | null;
  doi_status: DoiStatus;
  doi_confirmed_at: string | null;
  email_verified: boolean;
  unsubscribed_at: string | null;
  session_id: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReportRow {
  id: string;
  token: string;
  lead_id: string;
  primary_temperament: string;
  secondary_temperament: string | null;
  result_kind: string;
  score_boss: number;
  score_vibe: number;
  score_deep: number;
  score_chill: number;
  leading: string;
  secondaries: string;
  report_version: string;
  created_at: string;
}

export const scoresOf = (r: { score_boss: number; score_vibe: number; score_deep: number; score_chill: number }): Scores => ({
  boss: r.score_boss,
  vibe: r.score_vibe,
  deep: r.score_deep,
  chill: r.score_chill,
});

export interface Utm {
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_content?: string | null;
}

export const normalizeEmail = (e: string) => e.trim().toLowerCase();

export interface SubmitInput {
  email: string;
  firstName?: string | null;
  answers: AnswerKey[];
  result: QuizResult;
  marketingConsent: boolean;
  consentText: string | null;
  sessionId?: string | null;
  utm?: Utm;
}

/**
 * Create/update the lead, store answers + a new private report.
 * Submitting twice with the same email updates the lead (no duplicates) and issues a fresh report link.
 * Marketing consent is never silently downgraded or re-requested if already confirmed.
 */
export async function submitQuiz(input: SubmitInput) {
  const db = getBackend();
  const email = normalizeEmail(input.email);
  const t = now();
  const r = input.result;

  let existing = (await db.select("leads", { email }))[0] as Lead | undefined;
  const resultFields = {
    primary_temperament: r.primary,
    secondary_temperament: r.secondary,
    result_kind: r.kind,
    score_boss: r.scores.boss,
    score_vibe: r.scores.vibe,
    score_deep: r.scores.deep,
    score_chill: r.scores.chill,
    quiz_completed_at: t,
    updated_at: t,
  };

  let lead: Lead;
  let isNew = false;
  if (!existing) {
    const row: Row = {
      id: id(),
      email,
      first_name: input.firstName?.trim() || null,
      ...resultFields,
      marketing_consent: false,
      consent_text: null,
      consent_at: null,
      doi_status: "none",
      doi_confirmed_at: null,
      email_verified: false,
      unsubscribed_at: null,
      session_id: input.sessionId ?? null,
      utm_source: input.utm?.utm_source ?? null,
      utm_medium: input.utm?.utm_medium ?? null,
      utm_campaign: input.utm?.utm_campaign ?? null,
      utm_content: input.utm?.utm_content ?? null,
      created_at: t,
    };
    try {
      lead = (await db.insert("leads", row)) as Lead;
      isNew = true;
    } catch (e) {
      if (!(e instanceof UniqueViolation)) throw e;
      existing = (await db.select("leads", { email }))[0] as Lead;
    }
  }
  if (existing) {
    const patch: Row = { ...resultFields };
    if (input.firstName?.trim()) patch.first_name = input.firstName.trim();
    lead = (await db.update("leads", { id: existing.id }, patch))[0] as Lead;
  }
  lead = lead!;

  const reportId = id();
  const report = (await db.insert("reports", {
    id: reportId,
    token: newToken(),
    lead_id: lead.id,
    primary_temperament: r.primary,
    secondary_temperament: r.secondary,
    result_kind: r.kind,
    score_boss: r.scores.boss,
    score_vibe: r.scores.vibe,
    score_deep: r.scores.deep,
    score_chill: r.scores.chill,
    leading: r.leading.join(","),
    secondaries: r.secondaries.join(","),
    report_version: REPORT_VERSION,
    created_at: t,
  })) as ReportRow;

  for (const row of responseRows(input.answers))
    await db.insert("quiz_responses", { id: id(), lead_id: lead.id, report_id: reportId, ...row, created_at: t });

  // Marketing consent: record the request. Status becomes "pending" until the double opt-in link is clicked.
  let needsDoiEmail = false;
  if (input.marketingConsent && lead.doi_status !== "confirmed") {
    lead = (await db.update("leads", { id: lead.id }, {
      marketing_consent: true,
      consent_text: input.consentText,
      consent_at: t,
      doi_status: "pending",
      unsubscribed_at: null, // a fresh, explicit opt-in supersedes an old unsubscribe
      updated_at: t,
    }))[0] as Lead;
    await logConsent(lead.id, "marketing_opt_in_requested", input.consentText);
    needsDoiEmail = true;
  }
  return { lead, report, isNew, needsDoiEmail };
}

export async function logConsent(leadId: string, type: string, text?: string | null) {
  await getBackend().insert("consent_log", { id: id(), lead_id: leadId, type, text: text ?? null, created_at: now() });
}

export async function getReportByToken(token: string) {
  if (!token || token.length < 20) return null;
  const rep = (await getBackend().select("reports", { token }))[0] as ReportRow | undefined;
  if (!rep) return null;
  const lead = (await getBackend().select("leads", { id: rep.lead_id }))[0] as Lead | undefined;
  return lead ? { report: rep, firstName: lead.first_name, leadId: lead.id } : null;
}

export const getLead = async (leadId: string) => (await getBackend().select("leads", { id: leadId }))[0] as Lead | undefined;
export const getLeadByEmail = async (email: string) =>
  (await getBackend().select("leads", { email: normalizeEmail(email) }))[0] as Lead | undefined;

export async function confirmDoi(leadId: string): Promise<{ lead: Lead; firstTime: boolean } | null> {
  const lead = await getLead(leadId);
  if (!lead || !lead.marketing_consent) return null;
  if (lead.doi_status === "confirmed" && !lead.unsubscribed_at) return { lead, firstTime: false };
  const t = now();
  const updated = (await getBackend().update("leads", { id: leadId }, {
    doi_status: "confirmed",
    doi_confirmed_at: t,
    email_verified: true,
    unsubscribed_at: null,
    updated_at: t,
  }))[0] as Lead;
  await logConsent(leadId, "doi_confirmed");
  return { lead: updated, firstTime: true };
}

export async function unsubscribe(leadId: string): Promise<Lead | null> {
  const lead = await getLead(leadId);
  if (!lead) return null;
  if (lead.unsubscribed_at) return lead;
  const t = now();
  const updated = (await getBackend().update("leads", { id: leadId }, {
    unsubscribed_at: t,
    marketing_consent: false,
    updated_at: t,
  }))[0] as Lead;
  await logConsent(leadId, "unsubscribed");
  return updated;
}

/** Leads that may receive nurture emails: explicit consent + confirmed double opt-in + not unsubscribed. */
export async function nurtureEligibleLeads(): Promise<Lead[]> {
  const rows = (await getBackend().select("leads", { doi_status: "confirmed", marketing_consent: true, unsubscribed_at: { isNull: true } })) as Lead[];
  return rows.filter((l) => l.doi_confirmed_at);
}

export async function logEmail(leadId: string, type: string, status: "sent" | "failed" | "skipped", extra: { provider?: string; messageId?: string; error?: string } = {}) {
  await getBackend().insert("email_events", {
    id: id(),
    lead_id: leadId,
    email_type: type,
    status,
    provider: extra.provider ?? null,
    provider_message_id: extra.messageId ?? null,
    error: extra.error?.slice(0, 500) ?? null,
    created_at: now(),
  });
}

export async function hasEmail(leadId: string, type: string, status = "sent") {
  return (await getBackend().select("email_events", { lead_id: leadId, email_type: type, status })).length > 0;
}

export async function logClick(leadId: string, type: string, dest: string) {
  await getBackend().insert("email_events", { id: id(), lead_id: leadId, email_type: type, status: "clicked", provider: null, provider_message_id: dest, error: null, created_at: now() });
}

export async function logAnalytics(name: string, sessionId: string | null, props: Row) {
  await getBackend().insert("events", { id: id(), name, session_id: sessionId, props: JSON.stringify(props), created_at: now() });
}

export async function eventsSince(sinceIso: string) {
  return (await getBackend().select("events", { created_at: { gte: sinceIso } })) as { name: string; session_id: string | null; created_at: string; props: string }[];
}

export async function emailEventsSince(sinceIso: string) {
  return (await getBackend().select("email_events", { created_at: { gte: sinceIso } })) as { lead_id: string; email_type: string; status: string; created_at: string }[];
}

export async function allLeads() {
  return (await getBackend().select("leads", {}, { order: { column: "created_at", desc: true } })) as Lead[];
}

/** GDPR export: everything we hold about one email address. */
export async function exportLeadData(email: string) {
  const db = getBackend();
  const lead = await getLeadByEmail(email);
  if (!lead) return null;
  const [reports, responses, emails, consents] = await Promise.all([
    db.select("reports", { lead_id: lead.id }),
    db.select("quiz_responses", { lead_id: lead.id }),
    db.select("email_events", { lead_id: lead.id }),
    db.select("consent_log", { lead_id: lead.id }),
  ]);
  return { exported_at: now(), lead, reports: reports.map(({ token, ...r }) => r), quiz_responses: responses, email_events: emails, consent_log: consents };
}

/** GDPR erasure: remove the lead and every dependent row. Optionally remove at MailerLite separately. */
export async function deleteLeadData(leadId: string) {
  const db = getBackend();
  for (const t of ["quiz_responses", "reports", "email_events", "consent_log"]) await db.delete(t, { lead_id: leadId });
  return db.delete("leads", { id: leadId });
}

/** Retention policy enforcement. */
export async function purgeExpired(cfg: { unconfirmedMarketingLeadDays: number; reportOnlyLeadDays: number; eventDays: number }) {
  const db = getBackend();
  const ago = (d: number) => new Date(Date.now() - d * 86400000).toISOString();
  const leads = (await db.select("leads")) as Lead[];
  let purged = 0;
  for (const l of leads) {
    const age = l.created_at;
    const pendingStale = l.doi_status === "pending" && age < ago(cfg.unconfirmedMarketingLeadDays);
    const reportOnlyStale = l.doi_status === "none" && !l.marketing_consent && age < ago(cfg.reportOnlyLeadDays);
    if (pendingStale || reportOnlyStale) {
      await deleteLeadData(l.id);
      purged++;
    }
  }
  const events = await db.delete("events", { created_at: { lt: ago(cfg.eventDays) } });
  return { leadsPurged: purged, eventsPurged: events };
}
