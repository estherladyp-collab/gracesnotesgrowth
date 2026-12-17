import type { Metadata } from "next";
import { loadFunnel } from "@/lib/analytics/load";
import { allLeads } from "@/lib/store/repo";
import { getBackend } from "@/lib/store/backend";
import { emailConfigured } from "@/lib/email/provider";
import { isPurchaseConfigured, legalIsComplete, site } from "@/config/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const pct = (r: number | null) => (r === null ? "n/a" : `${(r * 100).toFixed(1)}%`);

export default async function Admin({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const days = Math.min(Math.max(Number((await searchParams).days) || 30, 1), 365);
  const [metrics, leads] = await Promise.all([loadFunnel(days), allLeads()]);
  const backend = getBackend().kind;
  const checks: [string, boolean, string][] = [
    ["Database", backend === "supabase", backend === "supabase" ? "Supabase connected" : "Local file store (development only)"],
    ["Email provider", emailConfigured(), emailConfigured() ? "Sending enabled" : "Not configured: no emails are being sent"],
    ["MailerLite sync", Boolean(process.env.MAILERLITE_API_KEY || (process.env.MAILERLITE_ACCOUNT_ID && process.env.MAILERLITE_FORM_ID)), process.env.MAILERLITE_API_KEY ? "API key" : "Hosted form endpoint (no unsubscribe sync)"],
    ["Purchase link", isPurchaseConfigured(), isPurchaseConfigured() ? "Set" : "Not set: guide page shows 'not available yet'; product emails are paused"],
    ["Legal details", legalIsComplete(), legalIsComplete() ? "Filled in" : "Placeholders still present in Impressum/Privacy"],
    ["Site URL", !site.url.includes("localhost"), site.url],
  ];
  const consented = leads.filter((l) => l.doi_status === "confirmed" && !l.unsubscribed_at).length;
  const pending = leads.filter((l) => l.doi_status === "pending").length;
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-3xl">Grace Notes: funnel dashboard</h1>
      <p className="mt-1 text-sm">Last {days} days · <a className="underline" href="?days=7">7</a> · <a className="underline" href="?days=30">30</a> · <a className="underline" href="?days=90">90</a></p>

      <h2 className="mt-8 text-xl">Launch checks</h2>
      <ul className="mt-2 space-y-1 text-sm">{checks.map(([n, ok, d]) => <li key={n}>{ok ? "✅" : "⚠️"} <strong>{n}:</strong> {d}</li>)}</ul>

      <h2 className="mt-8 text-xl">Funnel (every rate shows its denominator)</h2>
      <div className="mt-3 overflow-x-auto rounded-xl border border-cream-200 bg-cream-50">
        <table className="w-full text-left text-sm">
          <thead className="bg-sage-100 text-xs uppercase tracking-wider"><tr><th className="p-3">Metric</th><th className="p-3">Rate</th><th className="p-3">Numerator</th><th className="p-3">Denominator</th></tr></thead>
          <tbody>
            {metrics.map((m) => (
              <tr key={m.key} className="border-t border-cream-200 align-top">
                <td className="p-3 font-medium">{m.label}{m.note && <div className="text-xs font-normal text-charcoal/60">{m.note}</div>}</td>
                <td className="p-3 tabular-nums">{pct(m.rate)}</td>
                <td className="p-3 tabular-nums">{m.numerator} <span className="text-xs text-charcoal/60">{m.numeratorLabel}</span></td>
                <td className="p-3 tabular-nums">{m.denominator} <span className="text-xs text-charcoal/60">{m.denominatorLabel}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-charcoal/70">Visit-level steps only include visitors who accepted analytics. Lead-level figures come from the database and include everyone.</p>

      <h2 className="mt-8 text-xl">Leads</h2>
      <p className="text-sm">{leads.length} total · {consented} confirmed subscribers · {pending} awaiting double opt-in</p>
      <div className="mt-3 overflow-x-auto rounded-xl border border-cream-200 bg-cream-50">
        <table className="w-full text-left text-sm">
          <thead className="bg-sage-100 text-xs uppercase tracking-wider"><tr><th className="p-3">Created</th><th className="p-3">Email</th><th className="p-3">Result</th><th className="p-3">Marketing</th><th className="p-3">Source</th></tr></thead>
          <tbody>
            {leads.slice(0, 200).map((l) => (
              <tr key={l.id} className="border-t border-cream-200">
                <td className="p-3 whitespace-nowrap">{l.created_at.slice(0, 10)}</td>
                <td className="p-3">{l.email}</td>
                <td className="p-3">{l.primary_temperament}{l.secondary_temperament ? ` / ${l.secondary_temperament}` : ""} <span className="text-xs text-charcoal/60">({l.result_kind})</span></td>
                <td className="p-3">{l.unsubscribed_at ? "unsubscribed" : l.doi_status}</td>
                <td className="p-3">{[l.utm_source, l.utm_campaign].filter(Boolean).join(" / ") || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 className="mt-8 text-xl">Data requests</h2>
      <p className="text-sm">Export one person&apos;s data: <code>/api/admin/export?email=person@example.com</code> (GET). Delete: POST <code>/api/admin/delete</code> with <code>{`{"email": "…"}`}</code>. Both need the admin login.</p>
    </main>
  );
}
