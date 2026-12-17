import type { Metadata } from "next";
import { Container, SiteFooter, Wordmark } from "@/components/ui";
import { TokenAction } from "@/components/TokenAction";
import { verifyToken } from "@/lib/security/tokens";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false } };

export default async function Unsubscribe({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  const valid = !!verifyToken("unsub", t);
  return (
    <>
      <main id="main" className="py-16 text-center"><Container narrow>
        <Wordmark />
        <div className="mt-10 rounded-xl border border-cream-200 bg-cream-50 p-8">
          {valid ? (
            <>
              <h1 className="mb-3 text-3xl">Unsubscribe</h1>
              <p className="mb-6">Click below and you&apos;ll stop receiving emails from Grace Notes right away.</p>
              <TokenAction endpoint="/api/unsubscribe" token={t!} label="Unsubscribe me" doneTitle="You've been unsubscribed" doneText="You won't receive any more marketing emails from us. Your report link still works." errorFallback="Something went wrong. Please try again or contact us." />
            </>
          ) : (
            <><h1 className="text-3xl">This link isn&apos;t valid</h1><p className="mt-4">Please use the unsubscribe link from your most recent email, or <a className="underline" href="/contact">contact us</a> and we&apos;ll remove you.</p></>
          )}
        </div>
      </Container></main>
      <SiteFooter minimal />
    </>
  );
}
