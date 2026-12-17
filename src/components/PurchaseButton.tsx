"use client";
import { track } from "@/lib/analytics/client";
import { btnPrimary } from "./ui";

/** Goes to your checkout when NEXT_PUBLIC_PURCHASE_URL is set. Until then, it says so honestly instead of being a dead button. */
export function PurchaseButton({ live, url, where = "guide-top" }: { live: boolean; url: string; where?: string }) {
  if (!live) {
    return (
      <div role="status" className="rounded-lg border border-gold/60 bg-cream-50 p-5 text-sm">
        <p className="font-semibold text-forest">The guide isn&apos;t available to order just yet.</p>
        <p className="mt-1 text-charcoal/80">Check back soon. Your free report is yours to keep in the meantime.</p>
      </div>
    );
  }
  return (
    <a href={url} target="_blank" rel="noopener" onClick={() => track("product_cta_click", { where })} className={`${btnPrimary} w-full sm:w-auto`}>
      Get the guide
    </a>
  );
}
