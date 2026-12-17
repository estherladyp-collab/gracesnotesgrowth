import { beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { FileBackend, setBackend, getBackend } from "@/lib/store/backend";
import { setEmailProvider, type EmailProvider, type OutgoingEmail } from "@/lib/email/provider";
import { handleSubmit } from "@/lib/submit";
import * as repo from "@/lib/store/repo";
import { verifyToken, signToken } from "@/lib/security/tokens";
import { runNurture, unsubscribeUrl, confirmUrl } from "@/lib/email/flows";
import { computeFunnel } from "@/lib/analytics/metrics";
import { nextDue, NURTURE } from "@/lib/email/sequence";

const sent: OutgoingEmail[] = [];
const fake: EmailProvider = { name: "fake", delivers: true, async send(m) { sent.push(m); return { ok: true, messageId: "m" + sent.length }; } };
const A = (k: string) => Array(12).fill(k);
let ipn = 0;

function req(body: object, ip = `1.1.1.${++ipn}`) {
  return new Request("http://x/api/submit", { method: "POST", headers: { "x-forwarded-for": ip }, body: JSON.stringify({ formShownAt: Date.now() - 5000, ...body }) });
}

beforeEach(() => {
  sent.length = 0;
  setBackend(new FileBackend(path.join(fs.mkdtempSync(path.join(os.tmpdir(), "gn-")), "db.json")));
  setEmailProvider(fake);
  process.env.NEXT_PUBLIC_PURCHASE_URL = "";
});

describe("submit", () => {
  it("report-only request: stores lead, sends ONLY the transactional report, no marketing, no DOI", async () => {
    const res = await (await handleSubmit(req({ email: "Anna@Example.com", answers: A("B") }))).json();
    expect(res.ok).toBe(true);
    expect(res.marketingConsent).toBe(false);
    expect(sent).toHaveLength(1);
    expect(sent[0].subject).toBe("Your Grace Notes Temperament Report Is Ready");
    expect(sent[0].headers).toBeUndefined();
    const lead = await repo.getLeadByEmail("anna@example.com");
    expect(lead!.marketing_consent).toBe(false);
    expect(lead!.doi_status).toBe("none");
    expect(lead!.primary_temperament).toBe("boss");
    expect(await repo.nurtureEligibleLeads()).toHaveLength(0);
  });

  it("marketing consent → pending until double opt-in is confirmed; consent text + timestamp stored", async () => {
    await handleSubmit(req({ email: "b@example.com", answers: A("A"), marketingConsent: true }));
    expect(sent.map((m) => m.subject)).toEqual(["Your Grace Notes Temperament Report Is Ready", "Please confirm your Grace Notes subscription"]);
    let lead = (await repo.getLeadByEmail("b@example.com"))!;
    expect(lead.doi_status).toBe("pending");
    expect(lead.consent_at).toBeTruthy();
    expect(lead.consent_text).toMatch(/unsubscribe at any time/);
    expect(await repo.nurtureEligibleLeads()).toHaveLength(0);
    const c = await repo.confirmDoi(lead.id);
    expect(c!.firstTime).toBe(true);
    lead = (await repo.getLeadByEmail("b@example.com"))!;
    expect(lead.doi_status).toBe("confirmed");
    expect(lead.doi_confirmed_at).toBeTruthy();
    expect(await repo.nurtureEligibleLeads()).toHaveLength(1);
  });

  it("truthy-but-not-true consent values do not count", async () => {
    await handleSubmit(req({ email: "c@example.com", answers: A("C"), marketingConsent: "true" }));
    expect((await repo.getLeadByEmail("c@example.com"))!.marketing_consent).toBe(false);
  });

  it("resubmitting updates the same lead, issues a new report, never duplicates the lead", async () => {
    await handleSubmit(req({ email: "d@example.com", answers: A("D") }));
    await handleSubmit(req({ email: "D@example.com", answers: A("A") }));
    const leads = await repo.allLeads();
    expect(leads).toHaveLength(1);
    expect(leads[0].primary_temperament).toBe("vibe");
    expect((await getBackend().select("reports")).length).toBe(2);
  });

  it("recomputes the score on the server (client can't spoof a result)", async () => {
    await handleSubmit(req({ email: "e@example.com", answers: A("C"), scores: { boss: 12 }, primary: "boss" }));
    expect((await repo.getLeadByEmail("e@example.com"))!.primary_temperament).toBe("deep");
  });

  it("rejects bad email and bad answers; honeypot bots are dropped silently without storing", async () => {
    expect((await handleSubmit(req({ email: "nope", answers: A("A") }))).status).toBe(400);
    expect((await handleSubmit(req({ email: "f@example.com", answers: A("A").slice(1) }))).status).toBe(400);
    expect((await handleSubmit(req({ email: "f@example.com", answers: [...A("A").slice(1), "Z"] }))).status).toBe(400);
    await handleSubmit(req({ email: "bot@example.com", answers: A("A"), website: "http://spam" }));
    expect(await repo.getLeadByEmail("bot@example.com")).toBeUndefined();
  });

  it("rejects bot-speed submissions and rate-limits one IP", async () => {
    const r = new Request("http://x", { method: "POST", headers: { "x-forwarded-for": "9.9.9.9" }, body: JSON.stringify({ email: "g@example.com", answers: A("A"), formShownAt: Date.now() }) });
    expect((await handleSubmit(r)).status).toBe(429);
    let last = 200;
    for (let i = 0; i < 12; i++) last = (await handleSubmit(req({ email: `rl${i}@example.com`, answers: A("A") }, "7.7.7.7"))).status;
    expect(last).toBe(429);
  });

  it("stores 12 response rows per submission", async () => {
    await handleSubmit(req({ email: "h@example.com", answers: A("B") }));
    expect((await getBackend().select("quiz_responses")).length).toBe(12);
  });
});

describe("private report access", () => {
  it("needs the unguessable token; wrong/short tokens return nothing; no email leaks", async () => {
    const res = await (await handleSubmit(req({ email: "i@example.com", answers: A("B"), firstName: "Ida" }))).json();
    const token = res.reportUrl.split("/report/")[1];
    const ok = await repo.getReportByToken(token);
    expect(ok!.firstName).toBe("Ida");
    expect(JSON.stringify(ok)).not.toContain("i@example.com");
    expect(token.length).toBeGreaterThanOrEqual(30);
    expect(await repo.getReportByToken(token.slice(0, -1) + "x")).toBeNull();
    expect(await repo.getReportByToken("short")).toBeNull();
    expect(await repo.getReportByToken("")).toBeNull();
  });
});

describe("tokens", () => {
  it("verify only for the right purpose, reject tampering and expiry", () => {
    const t = signToken("unsub", "lead-1");
    expect(verifyToken("unsub", t)).toBe("lead-1");
    expect(verifyToken("doi", t)).toBeNull();
    expect(verifyToken("unsub", t.slice(0, -2) + "xx")).toBeNull();
    expect(verifyToken("unsub", "garbage")).toBeNull();
    vi.useFakeTimers();
    const e = signToken("doi", "l", 60);
    vi.advanceTimersByTime(61_000);
    expect(verifyToken("doi", e)).toBeNull();
    vi.useRealTimers();
  });
});

describe("unsubscribe, nurture, dedupe", () => {
  async function confirmedLead(email: string) {
    await handleSubmit(req({ email, answers: A("B"), marketingConsent: true }));
    const lead = (await repo.getLeadByEmail(email))!;
    await repo.confirmDoi(lead.id);
    return (await repo.getLeadByEmail(email))!;
  }

  it("timing: nothing before day 1; one email per run; no repeats; product emails wait for a purchase link", async () => {
    const lead = await confirmedLead("j@example.com");
    sent.length = 0;
    const t0 = new Date(lead.doi_confirmed_at!).getTime();
    let s = await runNurture(new Date(t0 + 3600_000));
    expect(s.sent).toBe(0);
    s = await runNurture(new Date(t0 + 1.1 * 86400000));
    expect(s.sent).toBe(1);
    expect(sent[0].subject).toBe("Your Strengths Are Not Random");
    s = await runNurture(new Date(t0 + 1.2 * 86400000));
    expect(s.sent).toBe(0);
    await runNurture(new Date(t0 + 2.1 * 86400000));
    await runNurture(new Date(t0 + 3.1 * 86400000));
    expect(sent.map((m) => m.subject)).toEqual(["Your Strengths Are Not Random", "The Pattern That Might Be Holding You Back", "You Don't Have to Become Someone Else to Grow"]);
    await runNurture(new Date(t0 + 7 * 86400000));
    expect(sent).toHaveLength(3);
    process.env.NEXT_PUBLIC_PURCHASE_URL = "https://example.com/buy";
    await runNurture(new Date(t0 + 7 * 86400000));
    await runNurture(new Date(t0 + 7 * 86400000));
    expect(sent.map((m) => m.subject).slice(3)).toEqual(["Ready to Turn Self-Awareness Into Action?", "Your Next 30 Days Can Look Different"]);
    await runNurture(new Date(t0 + 30 * 86400000));
    expect(sent).toHaveLength(5);
  });

  it("every nurture email has an unsubscribe link and one-click List-Unsubscribe headers", async () => {
    const lead = await confirmedLead("k@example.com");
    sent.length = 0;
    await runNurture(new Date(new Date(lead.doi_confirmed_at!).getTime() + 1.5 * 86400000));
    expect(sent[0].text).toContain("/unsubscribe?t=");
    expect(sent[0].html).toContain("Unsubscribe");
    expect(sent[0].headers!["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
    expect(verifyToken("unsub", sent[0].headers!["List-Unsubscribe"].match(/t=([^>]+)/)![1])).toBe(lead.id);
  });

  it("unsubscribed people receive nothing further, immediately", async () => {
    const lead = await confirmedLead("l@example.com");
    await repo.unsubscribe(lead.id);
    sent.length = 0;
    const s = await runNurture(new Date(Date.now() + 10 * 86400000));
    expect(s.eligible).toBe(0);
    expect(sent).toHaveLength(0);
    const after = (await repo.getLeadByEmail("l@example.com"))!;
    expect(after.unsubscribed_at).toBeTruthy();
    expect(after.marketing_consent).toBe(false);
  });

  it("report-only subscribers never receive nurture mail", async () => {
    await handleSubmit(req({ email: "m@example.com", answers: A("D") }));
    sent.length = 0;
    await runNurture(new Date(Date.now() + 30 * 86400000));
    expect(sent).toHaveLength(0);
  });

  it("does not claim emails were sent when no provider is configured", async () => {
    setEmailProvider({ name: "console", delivers: false, async send() { return { ok: true }; } });
    const res = await (await handleSubmit(req({ email: "n@example.com", answers: A("A") }))).json();
    expect(res.emailSent).toBe(false);
    expect(res.emailConfigured).toBe(false);
    expect(res.reportUrl).toContain("/report/");
  });

  it("unsubscribe/confirm URLs carry valid signed tokens", () => {
    expect(verifyToken("unsub", unsubscribeUrl("x").split("t=")[1])).toBe("x");
    expect(verifyToken("doi", confirmUrl("x").split("t=")[1])).toBe("x");
  });
});

describe("GDPR", () => {
  it("export has everything (without report tokens); deletion removes every dependent row", async () => {
    await handleSubmit(req({ email: "o@example.com", answers: A("B"), marketingConsent: true }));
    const exp = await repo.exportLeadData("o@example.com");
    expect(exp!.quiz_responses).toHaveLength(12);
    expect(exp!.consent_log.length).toBeGreaterThan(0);
    expect(JSON.stringify(exp)).not.toMatch(/"token"/);
    const lead = (await repo.getLeadByEmail("o@example.com"))!;
    await repo.deleteLeadData(lead.id);
    for (const t of ["leads", "reports", "quiz_responses", "email_events", "consent_log"]) expect(await getBackend().select(t)).toHaveLength(0);
  });

  it("retention purges stale unconfirmed leads but keeps confirmed subscribers", async () => {
    await handleSubmit(req({ email: "p@example.com", answers: A("A"), marketingConsent: true }));
    await handleSubmit(req({ email: "q@example.com", answers: A("A") }));
    const old = new Date(Date.now() - 400 * 86400000).toISOString();
    await getBackend().update("leads", {}, { created_at: old });
    const keep = (await repo.getLeadByEmail("p@example.com"))!;
    await repo.confirmDoi(keep.id);
    const r = await repo.purgeExpired({ unconfirmedMarketingLeadDays: 90, reportOnlyLeadDays: 365, eventDays: 400 });
    expect(r.leadsPurged).toBe(1);
    expect(await repo.getLeadByEmail("p@example.com")).toBeTruthy();
    expect(await repo.getLeadByEmail("q@example.com")).toBeUndefined();
  });
});

describe("funnel metrics", () => {
  it("states numerator and denominator for each metric", () => {
    const ev = (name: string, s: string) => ({ name, session_id: s });
    const m = computeFunnel({
      events: [ev("landing_page_view", "a"), ev("landing_page_view", "b"), ev("landing_page_view", "c"), ev("landing_page_view", "d"),
        ev("quiz_start", "a"), ev("quiz_start", "b"), ev("quiz_start", "b"), ev("quiz_complete", "a"), ev("report_requested", "a"),
        ev("report_view", "a"), ev("product_cta_click", "a")],
      emailEvents: [{ lead_id: "1", email_type: "x", status: "sent" }, { lead_id: "2", email_type: "x", status: "sent" }, { lead_id: "1", email_type: "x", status: "clicked" }, { lead_id: "1", email_type: "x", status: "clicked" }],
      reportsCount: 4, consentRequests: 2, doiConfirmed: 1,
    });
    const g = (k: string) => m.find((x) => x.key === k)!;
    expect([g("landing_to_start").numerator, g("landing_to_start").denominator]).toEqual([2, 4]);
    expect([g("quiz_completion").numerator, g("quiz_completion").denominator]).toEqual([1, 2]);
    expect([g("complete_to_report").numerator, g("complete_to_report").denominator]).toEqual([1, 1]);
    expect([g("optin_rate").numerator, g("optin_rate").denominator]).toEqual([2, 4]);
    expect(g("doi_rate").rate).toBe(0.5);
    expect([g("email_ctr").numerator, g("email_ctr").denominator]).toEqual([1, 2]);
    expect(g("product_cta").rate).toBe(1);
    expect(g("purchase").rate).toBeNull();
    m.forEach((x) => { expect(x.denominatorLabel).toBeTruthy(); expect(x.numeratorLabel).toBeTruthy(); });
  });

  it("empty data gives null rates, not NaN", () => {
    computeFunnel({ events: [], emailEvents: [], reportsCount: 0, consentRequests: 0, doiConfirmed: 0 }).forEach((m) => expect(m.rate).toBeNull());
  });
});

describe("sequence", () => {
  it("has the requested subjects and day offsets 1,2,3,4,6", () => {
    expect(NURTURE.map((n) => [n.dayOffset, n.subject])).toEqual([
      [1, "Your Strengths Are Not Random"], [2, "The Pattern That Might Be Holding You Back"],
      [3, "You Don't Have to Become Someone Else to Grow"], [4, "Ready to Turn Self-Awareness Into Action?"], [6, "Your Next 30 Days Can Look Different"],
    ]);
    expect(nextDue({ confirmedAt: new Date(0), now: new Date(0), sent: new Set() })).toBeNull();
  });
});
