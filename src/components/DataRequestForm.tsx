"use client";
import { useState } from "react";
import { btnPrimary } from "./ui";

export function DataRequestForm({ contactEmail }: { contactEmail: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent" | "noemail">("idle");
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setState("busy");
    const r = await fetch("/api/data-request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) }).catch(() => null);
    const d = await r?.json().catch(() => ({}));
    if (!r || !r.ok) { setErr(d?.error || "Something went wrong. Please try again."); return setState("idle"); }
    setState(d.emailConfigured ? "sent" : "noemail");
  }
  if (state === "sent") return <p role="status">If we hold data for that address, we&apos;ve emailed a confirmation link (valid for 2 hours). Click it to complete the deletion.</p>;
  if (state === "noemail") return <p role="status">Automated deletion emails aren&apos;t switched on yet. Please write to {contactEmail} from that address and we&apos;ll delete your data manually.</p>;
  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <label htmlFor="dr" className="block text-sm font-medium">Email address used for the test</label>
      <input id="dr" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="block min-h-[52px] w-full rounded-xl border-2 border-cream-200 bg-white px-4 py-3 focus:border-forest focus:outline-none" />
      {err && <p role="alert" className="text-sm text-red-800">{err}</p>}
      <button disabled={state === "busy"} className={`${btnPrimary} disabled:opacity-60`}>{state === "busy" ? "Sending…" : "Send confirmation email"}</button>
    </form>
  );
}
