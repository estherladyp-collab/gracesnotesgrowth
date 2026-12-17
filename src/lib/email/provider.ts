/**
 * Provider abstraction. Add a new service by implementing EmailProvider and registering it in getEmailProvider().
 * Built in: "resend" (needs RESEND_API_KEY) and "console" (development: logs, sends nothing).
 */
export interface OutgoingEmail {
  to: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
}
export interface SendResult {
  ok: boolean;
  messageId?: string;
  error?: string;
}
export interface EmailProvider {
  readonly name: string;
  /** false → nothing is really delivered, callers must not tell users an email was sent. */
  readonly delivers: boolean;
  send(msg: OutgoingEmail): Promise<SendResult>;
}

class ConsoleProvider implements EmailProvider {
  name = "console";
  delivers = false;
  async send(msg: OutgoingEmail): Promise<SendResult> {
    if (process.env.NODE_ENV !== "test") console.log(`[email:console] to=${msg.to} subject="${msg.subject}"`);
    return { ok: true, messageId: "console" };
  }
}

class ResendProvider implements EmailProvider {
  name = "resend";
  delivers = true;
  async send(msg: OutgoingEmail): Promise<SendResult> {
    const from = process.env.EMAIL_FROM;
    if (!from) return { ok: false, error: "EMAIL_FROM is not set" };
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          to: [msg.to],
          subject: msg.subject,
          html: msg.html,
          text: msg.text,
          headers: msg.headers,
          reply_to: process.env.EMAIL_REPLY_TO || undefined,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) return { ok: false, error: `resend ${res.status}: ${body?.message ?? "error"}` };
      return { ok: true, messageId: body.id };
    } catch (e) {
      return { ok: false, error: `resend network error: ${(e as Error).message}` };
    }
  }
}

let override: EmailProvider | null = null;
export const setEmailProvider = (p: EmailProvider | null) => (override = p);

export function getEmailProvider(): EmailProvider {
  if (override) return override;
  const which = (process.env.EMAIL_PROVIDER || (process.env.RESEND_API_KEY ? "resend" : "console")).toLowerCase();
  if (which === "resend" && process.env.RESEND_API_KEY) return new ResendProvider();
  return new ConsoleProvider();
}

export const emailConfigured = () => getEmailProvider().delivers;
