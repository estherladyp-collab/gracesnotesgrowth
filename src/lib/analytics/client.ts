"use client";
/**
 * Privacy-first analytics client.
 * - Nothing is stored or sent until the visitor clicks "Accept analytics" in the cookie banner.
 * - Strictly necessary / functional storage (quiz progress in sessionStorage, the consent choice itself) is always allowed.
 * - UTM parameters are kept in sessionStorage for the session and only attached to events/leads if analytics were accepted.
 */
export type ConsentState = { analytics: boolean; decidedAt: string } | null;

const CONSENT_KEY = "gn_consent_v1";
const SID_KEY = "gn_sid";
const UTM_KEY = "gn_utm";
export const CONSENT_EVENT = "gn-consent-changed";

export function getConsent(): ConsentState {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem(CONSENT_KEY) || "null");
  } catch {
    return null;
  }
}

export function setConsent(analytics: boolean) {
  localStorage.setItem(CONSENT_KEY, JSON.stringify({ analytics, decidedAt: new Date().toISOString() }));
  if (!analytics) localStorage.removeItem(SID_KEY);
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

export const analyticsAllowed = () => getConsent()?.analytics === true;

export function captureUtm() {
  if (typeof window === "undefined") return;
  const q = new URLSearchParams(window.location.search);
  const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
  if (!keys.some((k) => q.get(k))) return;
  const utm: Record<string, string> = {};
  keys.forEach((k) => q.get(k) && (utm[k] = q.get(k)!.slice(0, 100)));
  sessionStorage.setItem(UTM_KEY, JSON.stringify(utm));
}

export function getUtm(): Record<string, string> {
  if (!analyticsAllowed()) return {};
  try {
    return JSON.parse(sessionStorage.getItem(UTM_KEY) || "{}");
  } catch {
    return {};
  }
}

export function getSessionId(): string | null {
  if (!analyticsAllowed()) return null;
  let id = localStorage.getItem(SID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(SID_KEY, id);
  }
  return id;
}

const sentOnce = new Set<string>();

export function track(name: string, props: Record<string, unknown> = {}, opts: { once?: boolean } = {}) {
  if (typeof window === "undefined" || !analyticsAllowed()) return;
  const sessionId = getSessionId();
  if (!sessionId) return;
  const key = `${name}:${JSON.stringify(props)}`;
  if (opts.once) {
    if (sentOnce.has(key)) return;
    sentOnce.add(key);
  }
  const body = JSON.stringify({ name, sessionId, props: { ...getUtm(), ...props } });
  try {
    if (navigator.sendBeacon) navigator.sendBeacon("/api/events", new Blob([body], { type: "application/json" }));
    else fetch("/api/events", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } });
  } catch {
    /* analytics must never break the page */
  }
}
