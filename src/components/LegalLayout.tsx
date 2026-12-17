import { Container, SiteFooter, Wordmark } from "./ui";
import { legalIsComplete, site } from "@/config/site";

export function LegalLayout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <main id="main" className="py-12"><Container narrow>
        <Wordmark />
        <div className="mt-8 rounded-lg border-2 border-gold bg-cream-50 p-4 text-sm" role="note">
          <strong>Draft template, not legal advice.</strong> This page was generated with the site and describes how the software works.
          It has <u>not</u> been reviewed by a lawyer. Have all legal texts checked for your business setup before launch.
          {!legalIsComplete() && <> Fields in [SQUARE BRACKETS] are placeholders you must fill in (see README: business/legal details).</>}
        </div>
        <h1 className="mt-8 text-4xl">{title}</h1>
        <div className="legal mt-6 space-y-4 [&_h2]:mt-8 [&_h2]:text-2xl [&_li]:ml-5 [&_li]:list-disc [&_a]:underline">{children}</div>
      </Container></main>
      <SiteFooter minimal />
    </>
  );
}

export function Controller() {
  const l = site.legal;
  return (
    <p>
      {l.businessName}<br />{l.street}<br />{l.city}<br />{l.country}<br />Email: {l.email}
      {l.phone ? <><br />Phone: {l.phone}</> : null}
    </p>
  );
}
