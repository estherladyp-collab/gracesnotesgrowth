import type { Metadata } from "next";
import { Container, SiteFooter, Wordmark } from "@/components/ui";
import { TokenAction } from "@/components/TokenAction";
import { verifyToken } from "@/lib/security/tokens";

export const metadata: Metadata = { title: "Confirm deletion", robots: { index: false } };

export default async function ConfirmDelete({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  const valid = !!verifyToken("delete", t);
  return (
    <>
      <main id="main" className="py-16 text-center"><Container narrow>
        <Wordmark />
        <div className="mt-10 rounded-xl border border-cream-200 bg-cream-50 p-8">
          {valid ? (
            <>
              <h1 className="mb-3 text-3xl">Delete all my data</h1>
              <p className="mb-6">This permanently deletes your quiz answers, results, reports and subscription records. It can&apos;t be undone.</p>
              <TokenAction endpoint="/api/data-request/confirm" token={t!} label="Permanently delete my data" doneTitle="Your data has been deleted" doneText="Your report links no longer work and you will not receive further emails from us." errorFallback="Something went wrong. Please contact us." />
            </>
          ) : (
            <><h1 className="text-3xl">This link isn&apos;t valid</h1><p className="mt-4">It may have expired. Please submit a new request.</p></>
          )}
        </div>
      </Container></main>
      <SiteFooter minimal />
    </>
  );
}
