import type { Metadata } from "next";
import { Container, SiteFooter, Wordmark } from "@/components/ui";
import { TokenAction } from "@/components/TokenAction";
import { verifyToken } from "@/lib/security/tokens";

export const metadata: Metadata = { title: "Confirm subscription", robots: { index: false } };

export default async function Confirm({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  const valid = !!verifyToken("doi", t);
  return (
    <>
      <main id="main" className="py-16 text-center"><Container narrow>
        <Wordmark />
        <div className="mt-10 rounded-xl border border-cream-200 bg-cream-50 p-8">
          {valid ? (
            <>
              <h1 className="mb-3 text-3xl">Confirm your subscription</h1>
              <p className="mb-6">One click to confirm that you&apos;d like occasional personal growth tips, insights, and updates from Grace Notes. You can unsubscribe at any time.</p>
              <TokenAction endpoint="/api/confirm" token={t!} label="Yes, confirm my subscription" doneTitle="You're subscribed" doneText="Thank you. Your first email will arrive tomorrow. Every email includes an unsubscribe link." errorFallback="Something went wrong. Please try again." />
            </>
          ) : (
            <><h1 className="text-3xl">This link isn&apos;t valid</h1><p className="mt-4">It may have expired (links last 7 days). Take the test again and tick the subscription box to receive a new confirmation email. Your report doesn&apos;t depend on it.</p></>
          )}
        </div>
      </Container></main>
      <SiteFooter minimal />
    </>
  );
}
