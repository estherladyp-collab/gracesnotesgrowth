"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { QUESTIONS, QUESTION_COUNT } from "@/lib/quiz/questions";
import { scoreAnswers } from "@/lib/quiz/scoring";
import { resultHeadline, resultExplanation, DISCLAIMER } from "@/lib/content/report";
import { TEMPERAMENT_INFO } from "@/lib/content/temperaments";
import type { AnswerKey } from "@/lib/quiz/types";
import { ScoreChart } from "./ScoreChart";
import { Avatar, Container, GoldRule, Wordmark, btnPrimary } from "./ui";
import { MARKETING_CONSENT_TEXT } from "@/lib/consent-text";
import { captureUtm, getSessionId, getUtm, track } from "@/lib/analytics/client";
import { site } from "@/config/site";

type Step = "quiz" | "preview" | "capture" | "done";
type Saved = { answers: (AnswerKey | null)[]; index: number; step: Step };
const KEY = "gn_quiz_v1";
const KEYS: AnswerKey[] = ["A", "B", "C", "D"];

interface DoneInfo { reportUrl: string; emailSent: boolean; emailConfigured: boolean; marketingConsent: boolean; doiEmailSent: boolean }

export default function Quiz() {
  const [answers, setAnswers] = useState<(AnswerKey | null)[]>(Array(QUESTION_COUNT).fill(null));
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState<Step>("quiz");
  const [ready, setReady] = useState(false);
  const [done, setDone] = useState<DoneInfo | null>(null);
  const advance = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Restore progress (sessionStorage = this tab only, cleared when closed).
  useEffect(() => {
    captureUtm();
    try {
      const s: Saved | null = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (s && Array.isArray(s.answers) && s.answers.length === QUESTION_COUNT) {
        setAnswers(s.answers);
        setIndex(Math.min(Math.max(s.index, 0), QUESTION_COUNT - 1));
        setStep(s.step === "done" ? "preview" : s.step);
      }
    } catch { /* ignore */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || step === "done") return;
    sessionStorage.setItem(KEY, JSON.stringify({ answers, index, step } satisfies Saved));
  }, [answers, index, step, ready]);

  useEffect(() => { headingRef.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: "smooth" }); }, [index, step]);
  useEffect(() => () => clearTimeout(advance.current), []);

  const answered = answers.filter(Boolean).length;
  const complete = answered === QUESTION_COUNT;
  const result = useMemo(() => (complete ? scoreAnswers(answers as AnswerKey[]) : null), [complete, answers]);

  useEffect(() => {
    if (!ready) return;
    if (step === "quiz" && index === 0 && answered === 0) track("quiz_start", {}, { once: true });
    if (step === "preview" && result) { track("quiz_complete", { result: result.primary }, { once: true }); track("result_preview_view", { result: result.primary }, { once: true }); }
    if (step === "capture") track("email_form_view", {}, { once: true });
  }, [step, ready, result, index, answered]);

  const choose = useCallback((key: AnswerKey) => {
    clearTimeout(advance.current);
    setAnswers((prev) => { const n = [...prev]; n[index] = key; return n; });
    track("quiz_question_answered", { q: index + 1 });
    advance.current = setTimeout(() => {
      if (index < QUESTION_COUNT - 1) setIndex(index + 1);
      else setStep("preview");
    }, 280);
  }, [index]);

  const back = () => {
    clearTimeout(advance.current);
    if (step === "capture") return setStep("preview");
    if (step === "preview") { setStep("quiz"); return setIndex(QUESTION_COUNT - 1); }
    if (index > 0) setIndex(index - 1);
  };

  if (!ready) return <div className="min-h-[60vh]" aria-busy="true" />;

  const Header = (
    <header className="py-4"><Container className="flex items-center justify-between"><Wordmark /><span className="text-xs text-charcoal/60">Free · about 3 minutes</span></Container></header>
  );

  /* ---------- QUESTION ---------- */
  if (step === "quiz") {
    const q = QUESTIONS[index];
    const pct = Math.round(((index) / QUESTION_COUNT) * 100);
    return (
      <>
        {Header}
        <main id="main" className="pb-16">
          <Container narrow>
            <div className="flex items-center justify-between text-sm">
              <button type="button" onClick={back} disabled={index === 0}
                className="min-h-[44px] rounded-full px-3 font-medium text-forest underline-offset-4 hover:underline disabled:invisible">← Back</button>
              <p aria-live="polite" className="font-medium text-forest">Question {index + 1} of {QUESTION_COUNT}</p>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-sage-100" role="progressbar" aria-valuemin={0} aria-valuemax={QUESTION_COUNT} aria-valuenow={index + 1} aria-label="Quiz progress">
              <div className="h-full rounded-full bg-forest transition-all duration-500" style={{ width: `${Math.max(pct, 4) + (100 / QUESTION_COUNT)}%`, maxWidth: "100%" }} />
            </div>

            <div key={q.id} className="animate-rise pt-8">
              <h1 ref={headingRef} tabIndex={-1} className="text-[1.7rem] outline-none sm:text-3xl" id={`q-${q.id}`}>{q.text}</h1>
              <div role="radiogroup" aria-labelledby={`q-${q.id}`} className="mt-6 grid gap-3">
                {KEYS.map((k) => {
                  const selected = answers[index] === k;
                  return (
                    <button key={k} type="button" role="radio" aria-checked={selected} onClick={() => choose(k)}
                      className={`flex min-h-[64px] w-full items-center gap-4 rounded-lg border p-4 text-left text-[1.02rem] leading-snug transition-colors ${selected ? "border-forest bg-forest text-cream" : "border-forest/20 bg-cream-50 hover:border-forest/60"}`}>
                      <span aria-hidden className={`w-6 shrink-0 text-center font-serif text-2xl italic ${selected ? "text-gold" : "text-forest/60"}`}>{k}</span>
                      <span>{q.answers[k]}</span>
                    </button>
                  );
                })}
              </div>
              {answers[index] && index === QUESTION_COUNT - 1 && (
                <button type="button" className={`${btnPrimary} mt-6 w-full`} onClick={() => { clearTimeout(advance.current); setStep("preview"); }}>See my results</button>
              )}
              {answers[index] && index < QUESTION_COUNT - 1 && (
                <button type="button" onClick={() => { clearTimeout(advance.current); setIndex(index + 1); }} className="mt-4 text-sm text-forest underline underline-offset-4">Next question →</button>
              )}
            </div>
          </Container>
        </main>
      </>
    );
  }

  if (!result) { setStep("quiz"); return null; }
  const lead = result.leading.map((t) => TEMPERAMENT_INFO[t]);
  const primary = TEMPERAMENT_INFO[result.primary];
  const headline = resultHeadline(result);

  /* ---------- PREVIEW ---------- */
  if (step === "preview") {
    return (
      <>
        {Header}
        <main id="main" className="pb-16">
          <Container narrow>
            <button type="button" onClick={back} className="min-h-[44px] rounded-full px-3 text-sm font-medium text-forest hover:underline">← Back</button>
            <div className="animate-rise rounded-xl border border-cream-200 bg-cream-50 p-6 text-center sm:p-10">
              <div className="flex justify-center"><Avatar size={84} /></div>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.22em] text-forest/70">Your results are in!</p>
              <h1 ref={headingRef} tabIndex={-1} className="mt-2 text-3xl outline-none sm:text-4xl">
                {result.kind === "single" ? <>You may have <span className="uppercase">{primary.name}</span>.</> : <>Your result: {headline}</>}
              </h1>
              <GoldRule className="mx-auto my-5" />
              <p className="text-left sm:text-center">{lead.map((t) => t.preview.line).join(" ")}</p>
              <p className="mt-3 text-left text-sm text-charcoal/80 sm:text-center">{resultExplanation(result)}</p>

              <div className="mt-6 grid gap-3 text-left sm:grid-cols-2">
                <div className="rounded-lg bg-sage-100 p-4"><p className="text-xs font-semibold uppercase tracking-widest text-forest">One strength</p><p className="mt-1 text-sm">{primary.preview.strength}</p></div>
                <div className="rounded-lg bg-cream p-4 ring-1 ring-cream-200"><p className="text-xs font-semibold uppercase tracking-widest text-forest">One possible growth area</p><p className="mt-1 text-sm">{primary.preview.growth}</p></div>
              </div>

              <div className="mt-8 text-left"><ScoreChart scores={result.scores} highlight={result.leading} /></div>

              <button type="button" className={`${btnPrimary} mt-9 w-full`} onClick={() => setStep("capture")}>Get my full report</button>
              <p className="mt-4 text-xs text-charcoal/65">{DISCLAIMER}</p>
            </div>
          </Container>
        </main>
      </>
    );
  }

  /* ---------- CAPTURE + DONE ---------- */
  return (
    <>
      {Header}
      <main id="main" className="pb-16">
        <Container narrow>
          {step === "capture" && <button type="button" onClick={back} className="min-h-[44px] rounded-full px-3 text-sm font-medium text-forest hover:underline">← Back to my result</button>}
          {step === "capture" ? (
            <CaptureForm answers={answers as AnswerKey[]} resultLabel={headline} onDone={(d) => { setDone(d); setStep("done"); sessionStorage.removeItem(KEY); }} headingRef={headingRef} />
          ) : (
            done && <Done info={done} headline={headline} headingRef={headingRef} />
          )}
        </Container>
      </main>
    </>
  );
}

/* ================= EMAIL CAPTURE ================= */
function CaptureForm({ answers, resultLabel, onDone, headingRef }: { answers: AnswerKey[]; resultLabel: string; onDone: (d: DoneInfo) => void; headingRef: React.RefObject<HTMLHeadingElement | null> }) {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false); // unchecked by default, always
  const [website, setWebsite] = useState(""); // honeypot
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const shownAt = useRef(Date.now());
  const tsToken = useRef("");
  const tsBox = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!site.turnstileSiteKey) return;
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = () => (window as any).turnstile?.render(tsBox.current, { sitekey: site.turnstileSiteKey, callback: (t: string) => (tsToken.current = t) });
    document.head.appendChild(s);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) { setEmailError("Please enter a valid email address."); return; }
    setEmailError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), firstName: firstName.trim() || undefined, answers, marketingConsent: consent, website, formShownAt: shownAt.current, sessionId: getSessionId(), utm: getUtm(), turnstileToken: tsToken.current || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        if (data.field === "email") setEmailError(data.error);
        else setError(data.error || "Something went wrong. Please try again.");
        return;
      }
      track("report_requested", {});
      if (consent) track("marketing_consent_given", {});
      onDone(data);
    } catch {
      setError("We couldn't reach the server. Please check your connection and try again. Your answers are saved.");
    } finally {
      setBusy(false);
    }
  }

  const field = "mt-1.5 block w-full rounded-xl border-2 border-cream-200 bg-white px-4 py-3.5 text-base text-charcoal placeholder:text-charcoal/40 focus:border-forest focus:outline-none min-h-[52px]";
  return (
    <div className="animate-rise rounded-xl border border-cream-200 bg-cream-50 p-6 sm:p-10">
      <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-forest/70">Your result: {resultLabel}</p>
      <h1 ref={headingRef} tabIndex={-1} className="mt-3 text-center text-3xl outline-none sm:text-4xl">Your Personal Temperament Report Is Ready!</h1>
      <GoldRule className="mx-auto my-5" />
      <p className="text-center">Discover your strengths, understand your patterns, and learn how to grow with your natural temperament.</p>

      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        <div>
          <label htmlFor="fn" className="text-sm font-medium">First name <span className="font-normal text-charcoal/60">(optional)</span></label>
          <input id="fn" name="firstName" autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} maxLength={60} className={field} />
        </div>
        <div>
          <label htmlFor="em" className="text-sm font-medium">Email address <span aria-hidden className="text-forest">*</span><span className="sr-only">(required)</span></label>
          <input id="em" name="email" type="email" inputMode="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!emailError} aria-describedby={emailError ? "em-err" : undefined} className={`${field} ${emailError ? "!border-red-700" : ""}`} placeholder="you@example.com" />
          {emailError && <p id="em-err" role="alert" className="mt-1.5 text-sm text-red-800">{emailError}</p>}
        </div>

        {/* Honeypot: hidden from people and assistive tech; bots fill it. */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
        </div>
        {site.turnstileSiteKey && <div ref={tsBox} />}

        <p className="text-sm text-charcoal/80">Your report will be sent to your email address.</p>

        <label className="flex cursor-pointer items-start gap-3 rounded-lg bg-sage-100/60 p-4 text-sm leading-relaxed">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#244331]" />
          <span>{MARKETING_CONSENT_TEXT} <span className="block pt-1 text-xs text-charcoal/65">Optional. You&apos;ll get your report either way.</span></span>
        </label>

        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-900">{error}</p>}

        <button type="submit" disabled={busy} className={`${btnPrimary} w-full disabled:opacity-60`}>
          {busy ? "Sending…" : "Send me my free report"}
        </button>

        <p className="text-center text-xs leading-relaxed text-charcoal/65">
          We use your email to deliver your report (Art. 6(1)(b) GDPR). By continuing you agree to our{" "}
          <Link href="/privacy" target="_blank" className="underline">Privacy Policy</Link> and{" "}
          <Link href="/terms" target="_blank" className="underline">Terms</Link>. Questions? <Link href="/contact" target="_blank" className="underline">Contact</Link>.
        </p>
      </form>
    </div>
  );
}

function Done({ info, headline, headingRef }: { info: DoneInfo; headline: string; headingRef: React.RefObject<HTMLHeadingElement | null> }) {
  return (
    <div className="animate-rise rounded-xl border border-cream-200 bg-cream-50 p-6 text-center sm:p-10">
      <div className="flex justify-center"><Avatar size={84} /></div>
      <h1 ref={headingRef} tabIndex={-1} className="mt-5 text-3xl outline-none sm:text-4xl">Your report is ready</h1>
      <GoldRule className="mx-auto my-5" />
      <p>Result: <strong>{headline}</strong></p>
      <a href={info.reportUrl} className={`${btnPrimary} mt-7 w-full`}>Open my full report</a>
      <div role="status" className="mt-6 space-y-2 text-sm text-charcoal/80">
        {info.emailSent && <p>We&apos;ve also emailed you a private link to your report. It may take a minute, and it&apos;s worth checking spam.</p>}
        {!info.emailSent && info.emailConfigured && <p>We couldn&apos;t send the email just now. Please use the button above and bookmark the page. It&apos;s a private link just for you.</p>}
        {!info.emailSent && !info.emailConfigured && <p>Bookmark your report page. It&apos;s a private link just for you.</p>}
        {info.marketingConsent && !info.doiEmailSent && <p>We couldn&apos;t send the confirmation email for your subscription just now, so you&apos;re not subscribed yet. Your report is unaffected.</p>}
        {info.marketingConsent && info.doiEmailSent && <p>Because you asked for tips and updates, we&apos;ve sent a separate email asking you to confirm your subscription. You won&apos;t receive any marketing until you click it.</p>}
      </div>
    </div>
  );
}
