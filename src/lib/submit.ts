import { validateAnswers, scoreAnswers } from "@/lib/quiz/scoring";
import { submitQuiz } from "@/lib/store/repo";
import { sendReportEmail, sendDoiEmail, reportUrl } from "@/lib/email/flows";
import { emailConfigured } from "@/lib/email/provider";
import { isValidEmail, cleanName, cleanUtm } from "@/lib/security/validate";
import { rateLimit, clientIp, verifyTurnstile } from "@/lib/security/ratelimit";
import { MARKETING_CONSENT_TEXT } from "@/lib/consent-text";
import { json } from "@/lib/api";

const MIN_FORM_MS = 1500;

export async function handleSubmit(req: Request): Promise<Response> {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  const ip = clientIp(req);

  // Spam protection: honeypot, minimum fill time, rate limits, optional Turnstile.
  if (typeof body.website === "string" && body.website.trim() !== "") return json({ ok: true, spam: true }); // silently drop bots
  if (typeof body.formShownAt === "number" && Date.now() - body.formShownAt < MIN_FORM_MS) return json({ error: "Please try again." }, 429);
  if (!rateLimit(`submit:ip:${ip}`, 10, 3600_000)) return json({ error: "Too many attempts. Please try again later." }, 429);
  if (!(await verifyTurnstile(body.turnstileToken, ip))) return json({ error: "Spam check failed. Please try again." }, 400);

  if (!isValidEmail(body.email)) return json({ error: "Please enter a valid email address.", field: "email" }, 400);
  if (!validateAnswers(body.answers)) return json({ error: "Your answers look incomplete. Please retake the test." }, 400);
  if (!rateLimit(`submit:email:${body.email.toLowerCase()}`, 5, 3600_000)) return json({ error: "Too many attempts for this email. Please try again later." }, 429);

  const result = scoreAnswers(body.answers); // always recomputed server-side
  const marketingConsent = body.marketingConsent === true; // strictly boolean true; default is unchecked
  const utm = body.utm && typeof body.utm === "object"
    ? { utm_source: cleanUtm(body.utm.utm_source), utm_medium: cleanUtm(body.utm.utm_medium), utm_campaign: cleanUtm(body.utm.utm_campaign), utm_content: cleanUtm(body.utm.utm_content) }
    : undefined;

  const { lead, report, needsDoiEmail } = await submitQuiz({
    email: body.email,
    firstName: cleanName(body.firstName),
    answers: body.answers,
    result,
    marketingConsent,
    consentText: marketingConsent ? MARKETING_CONSENT_TEXT : null,
    sessionId: typeof body.sessionId === "string" ? body.sessionId.slice(0, 64) : null,
    utm,
  });

  const reportMail = await sendReportEmail(lead, report);
  let doiMailSent = false;
  if (needsDoiEmail) doiMailSent = (await sendDoiEmail(lead)).sent;

  return json({
    ok: true,
    reportUrl: reportUrl(report.token), // private link; also returned so the report is reachable even without email
    emailSent: reportMail.sent,
    emailConfigured: emailConfigured(),
    marketingConsent,
    doiEmailSent: doiMailSent,
  });
}
