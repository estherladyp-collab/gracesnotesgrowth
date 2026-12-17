import { site } from "@/config/site";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export interface EmailContent {
  subject: string;
  preheader: string;
  heading: string;
  paragraphs: string[];
  cta?: { label: string; url: string };
  /** Marketing emails get unsubscribe + postal address in the footer. */
  unsubscribeUrl?: string;
  footerNote?: string;
}

const C = site.brand.colors;

export function legalFooterText(): string {
  const l = site.legal;
  return [l.businessName, `${l.street}, ${l.city}`, l.country].filter(Boolean).join(" · ");
}

export function renderEmail(c: EmailContent): { html: string; text: string } {
  const paras = c.paragraphs.map((p) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.65;color:${C.charcoal}">${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
  const cta = c.cta
    ? `<p style="margin:28px 0"><a href="${esc(c.cta.url)}" style="background:${C.forest};color:#ffffff;text-decoration:none;padding:15px 28px;border-radius:999px;font-weight:600;font-size:15px;letter-spacing:.06em;display:inline-block">${esc(c.cta.label)}</a></p>`
    : "";
  const unsub = c.unsubscribeUrl
    ? `<p style="margin:14px 0 0">You're receiving this because you asked for tips and updates from Grace Notes. <a href="${esc(c.unsubscribeUrl)}" style="color:${C.forest}">Unsubscribe</a> at any time.</p>`
    : "";
  const html = `<!doctype html><html><body style="margin:0;background:${C.cream};font-family:Helvetica,Arial,sans-serif">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(c.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.cream}"><tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fffdf8;border-radius:18px;border:1px solid #e6dcc7">
<tr><td style="padding:30px 32px 0;text-align:center">
<div style="font-family:Georgia,'Times New Roman',serif;font-size:26px;color:${C.forest};letter-spacing:.02em">Grace Notes</div>
<div style="width:48px;height:2px;background:${C.gold};margin:12px auto 0"></div></td></tr>
<tr><td style="padding:26px 32px 8px">
<h1 style="margin:0 0 18px;font-family:Georgia,'Times New Roman',serif;font-weight:normal;font-size:25px;line-height:1.3;color:${C.forest}">${esc(c.heading)}</h1>
${paras}${cta}
</td></tr>
<tr><td style="padding:8px 32px 28px;font-size:12px;line-height:1.6;color:#6b726c;border-top:1px solid #efe6d3">
<p style="margin:16px 0 0">${esc(c.footerNote ?? site.tagline)}</p>${unsub}
<p style="margin:14px 0 0">${esc(legalFooterText())}</p>
</td></tr></table></td></tr></table></body></html>`;

  const text = [
    c.heading,
    "",
    ...c.paragraphs,
    c.cta ? `\n${c.cta.label}: ${c.cta.url}` : "",
    "",
    "--",
    c.footerNote ?? site.tagline,
    c.unsubscribeUrl ? `Unsubscribe: ${c.unsubscribeUrl}` : "",
    legalFooterText(),
  ]
    .filter((l) => l !== undefined)
    .join("\n");
  return { html, text };
}
