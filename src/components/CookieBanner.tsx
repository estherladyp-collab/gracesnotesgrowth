"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getConsent, setConsent } from "@/lib/analytics/client";
import { site } from "@/config/site";

/** Equal-weight Accept / Reject buttons. "Reject" and "Accept" are the same size and prominence. */
export function CookieBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!site.analytics.enabled) return;
    setOpen(getConsent() === null);
    const reopen = () => setOpen(true);
    window.addEventListener("gn-open-cookie-settings", reopen);
    return () => window.removeEventListener("gn-open-cookie-settings", reopen);
  }, []);

  if (!open) return null;
  const choose = (v: boolean) => { setConsent(v); setOpen(false); };
  const btn = "flex-1 rounded-full border border-forest px-4 py-2.5 text-sm font-medium min-h-[44px]";

  return (
    <div role="dialog" aria-modal="false" aria-labelledby="cookie-title"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-lg border border-cream-200 bg-cream-50 p-5 print:hidden">
      <h2 id="cookie-title" className="font-serif text-base text-forest">Your privacy choice</h2>
      <p className="mt-1 text-sm leading-snug">
        Anonymous, first-party statistics help us improve the quiz. No ads, no third-party trackers, and only if you say yes.{" "}
        <Link href="/privacy" className="underline">Privacy policy</Link>
      </p>
      <div className="mt-3 flex gap-3">
        <button onClick={() => choose(false)} className={`${btn} bg-transparent text-forest hover:bg-sage-100`}>Only essential</button>
        <button onClick={() => choose(true)} className={`${btn} bg-forest text-cream hover:bg-forest-700`}>Accept analytics</button>
      </div>
    </div>
  );
}

export function CookieSettingsButton({ className = "" }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event("gn-open-cookie-settings"))}>
      Cookie settings
    </button>
  );
}
