/**
 * MailerLite audience sync. Called ONLY after a person has opted in to marketing AND confirmed via our double opt-in link.
 *
 * Two modes:
 *  1. API (recommended): MAILERLITE_API_KEY (+ optional MAILERLITE_GROUP_ID). Supports unsubscribe sync too.
 *  2. Hosted form endpoint (no key): MAILERLITE_ACCOUNT_ID + MAILERLITE_FORM_ID, the same endpoint your embedded form uses.
 *     Cannot sync unsubscribes back; use MailerLite's own unsubscribe link in anything sent from MailerLite.
 */
export interface AudienceResult {
  ok: boolean;
  mode: "api" | "form" | "off";
  error?: string;
}

export async function addToAudience(email: string, firstName: string | null, fields: Record<string, string> = {}): Promise<AudienceResult> {
  const key = process.env.MAILERLITE_API_KEY;
  if (key) {
    try {
      const res = await fetch("https://connect.mailerlite.com/api/subscribers", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          email,
          fields: { name: firstName ?? undefined, ...fields },
          groups: process.env.MAILERLITE_GROUP_ID ? [process.env.MAILERLITE_GROUP_ID] : undefined,
          status: "active",
        }),
      });
      if (!res.ok) return { ok: false, mode: "api", error: `mailerlite ${res.status}` };
      return { ok: true, mode: "api" };
    } catch (e) {
      return { ok: false, mode: "api", error: (e as Error).message };
    }
  }
  const acc = process.env.MAILERLITE_ACCOUNT_ID;
  const form = process.env.MAILERLITE_FORM_ID;
  if (acc && form) {
    try {
      const body = new URLSearchParams({ "fields[email]": email, "ml-submit": "1", anticsrf: "true" });
      if (firstName) body.set("fields[name]", firstName);
      const res = await fetch(`https://dashboard.mailerlite.com/jsonp/${acc}/forms/${form}/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      });
      return res.ok ? { ok: true, mode: "form" } : { ok: false, mode: "form", error: `mailerlite form ${res.status}` };
    } catch (e) {
      return { ok: false, mode: "form", error: (e as Error).message };
    }
  }
  return { ok: false, mode: "off", error: "MailerLite not configured" };
}

/** Marks the subscriber as unsubscribed at MailerLite (keeps the record so they are not re-added). */
export async function unsubscribeInAudience(email: string): Promise<AudienceResult> {
  const key = process.env.MAILERLITE_API_KEY;
  if (!key) return { ok: false, mode: "off", error: "unsubscribe sync needs MAILERLITE_API_KEY" };
  try {
    const res = await fetch("https://connect.mailerlite.com/api/subscribers", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email, status: "unsubscribed" }),
    });
    return { ok: res.ok, mode: "api", error: res.ok ? undefined : `mailerlite ${res.status}` };
  } catch (e) {
    return { ok: false, mode: "api", error: (e as Error).message };
  }
}

/** GDPR erasure at MailerLite ("forget" permanently deletes the subscriber and their data). */
export async function forgetInAudience(email: string): Promise<AudienceResult> {
  const key = process.env.MAILERLITE_API_KEY;
  if (!key) return { ok: false, mode: "off", error: "erasure sync needs MAILERLITE_API_KEY: delete the contact manually in MailerLite" };
  try {
    const find = await fetch(`https://connect.mailerlite.com/api/subscribers/${encodeURIComponent(email)}`, {
      headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
    });
    if (find.status === 404) return { ok: true, mode: "api" };
    const id = (await find.json())?.data?.id;
    if (!id) return { ok: false, mode: "api", error: "subscriber id missing" };
    const del = await fetch(`https://connect.mailerlite.com/api/subscribers/${id}/forget`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
    });
    return { ok: del.ok, mode: "api", error: del.ok ? undefined : `mailerlite ${del.status}` };
  } catch (e) {
    return { ok: false, mode: "api", error: (e as Error).message };
  }
}
