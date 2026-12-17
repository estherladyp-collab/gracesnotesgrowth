import type { Metadata } from "next";
import { Container, SiteFooter, Wordmark } from "@/components/ui";
import { DataRequestForm } from "@/components/DataRequestForm";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Delete my data" };

export default function DataRequest() {
  return (
    <>
      <main id="main" className="py-14"><Container narrow>
        <Wordmark />
        <h1 className="mt-8 text-4xl">Delete my data</h1>
        <p className="mt-4">Enter the email address you used. We&apos;ll send a confirmation link; once you click it, we permanently delete your quiz answers, results, reports and subscription records. For a copy of your data (access / portability), or any other privacy request, please <a className="underline" href="/contact">contact us</a>.</p>
        <div className="mt-8 rounded-xl border border-cream-200 bg-cream-50 p-6"><DataRequestForm contactEmail={site.legal.email} /></div>
      </Container></main>
      <SiteFooter minimal />
    </>
  );
}
