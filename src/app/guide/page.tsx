import type { Metadata } from "next";
import Image from "next/image";
import { site, isPurchaseConfigured } from "@/config/site";
import { Container, Eyebrow, GoldRule, SiteFooter, Wordmark, btnPrimary } from "@/components/ui";
import { PageEvent } from "@/components/Track";
import { PurchaseButton } from "@/components/PurchaseButton";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: `${site.product.name}: the complete guide`,
  description: site.product.subtitle,
};

const INCLUDES = [
  ["A temperament assessment", "Start by confirming your natural patterns."],
  ["Four temperament descriptions", "Boss Vibe, Vibe, Deep One, and Chill Vibe in depth."],
  ["Five life areas", "Confidence, work, money, relationships, and self."],
  ["Individual 30-day growth protocols", "A practical plan built around your temperament."],
  ["Practical scripts for real-life conversations", "Words to use when it matters."],
  ["A progress sheet", "See how far you've come."],
] as const;

export default function GuidePage() {
  const live = isPurchaseConfigured();
  return (
    <>
      <PageEvent name="guide_page_view" />
      <header className="py-5"><Container className="flex justify-center sm:justify-start"><Wordmark /></Container></header>
      <main id="main">
        <section className="py-10 sm:py-16">
          <Container className="grid items-center gap-10 md:grid-cols-[1.2fr_1fr]">
            <div>
              <Eyebrow>{site.product.format}</Eyebrow>
              <h1 className="mt-3 text-4xl sm:text-5xl">{site.product.name}</h1>
              <GoldRule className="my-5" />
              <p className="text-xl">{site.product.subtitle}</p>
              <p className="mt-4">Your free report helped you understand your natural tendencies. This guide helps you turn that self-awareness into practical growth, across the five areas of life that matter most.</p>
              <div className="mt-8"><PurchaseButton live={live} url={site.product.purchaseUrl} /></div>
            </div>
            <div className="mx-auto w-56 sm:w-72">
              <Image src={site.brand.assets.productMockup} alt={`${site.product.name} cover (placeholder mockup)`} width={400} height={520} className="h-auto w-full rounded-md shadow-2xl" unoptimized priority />
            </div>
          </Container>
        </section>

        <section className="bg-cream-50 py-14 sm:py-16">
          <Container>
            <h2 className="text-center text-3xl sm:text-4xl">What&apos;s inside</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {INCLUDES.map(([t, d]) => (
                <div key={t} className="rounded-lg border border-cream-200 bg-cream p-5">
                  <h3 className="font-sans text-base font-semibold !text-forest">{t}</h3>
                  <p className="mt-1 text-sm text-charcoal/80">{d}</p>
                </div>
              ))}
            </div>
            <p className="mx-auto mt-8 max-w-xl text-center text-sm text-charcoal/70">
              Like the free report, the guide is a self-reflection resource, not a diagnosis, therapy, or financial advice.
            </p>
          </Container>
        </section>

        <section className="py-14 text-center">
          <Container narrow>
            <h2 className="text-3xl">Ready to turn self-awareness into action?</h2>
            <div className="mt-6"><PurchaseButton live={live} url={site.product.purchaseUrl} where="guide-bottom" /></div>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
