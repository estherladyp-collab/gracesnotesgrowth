import Image from "next/image";
import { site } from "@/config/site";
import { LIST } from "@/lib/content/temperaments";
import { ArchPortrait, Container, Eyebrow, GoldRule, SiteFooter, Wordmark, btnPrimary } from "@/components/ui";
import { PageEvent, TrackedLink } from "@/components/Track";

const DISCOVER = [
  ["Your natural strengths", "Recognize the qualities and abilities that come naturally to you."],
  ["Your blind spots", "Understand patterns that may hold you back."],
  ["Your relationship patterns", "Explore how your temperament may influence communication, connection, and conflict."],
  ["Your personal growth path", "Discover practical ways to build confidence and work with your natural tendencies."],
] as const;

export default function Landing() {
  return (
    <>
      <PageEvent name="landing_page_view" />
      <header className="border-b border-forest/10 py-4">
        <Container className="flex items-center justify-between">
          <Wordmark />
          <span className="hidden text-[11px] uppercase tracking-[0.28em] text-forest/60 sm:block">{site.tagline}</span>
        </Container>
      </header>

      <main id="main">
        {/* HERO */}
        <section className="pb-16 pt-8 sm:pb-24 sm:pt-14">
          <Container className="grid items-center gap-8 md:grid-cols-[1.3fr_1fr] md:gap-20">
            <div className="text-center md:text-left">
              <Eyebrow>Free temperament assessment</Eyebrow>
              <h1 className="mt-4 text-[2.05rem] leading-[1.08] sm:text-6xl md:text-[3.9rem]">Why Do You Think, Feel, and <em>React</em> the Way You Do?</h1>
              <p className="mt-5 text-[1.05rem] leading-relaxed text-charcoal/90 sm:mt-6 sm:text-xl">
                Discover your natural temperament and understand how it may influence your confidence, relationships, work, money habits, and everyday decisions.
              </p>
              <p className="mt-3 hidden text-charcoal/75 sm:block">
                Take our free 12-question temperament assessment and discover the personality patterns that make you uniquely you.
              </p>
              <div className="mt-6 sm:mt-8">
                <TrackedLink href="/test" event="landing_cta_click" where="hero" className={`${btnPrimary} w-full sm:w-auto`}>Discover my temperament</TrackedLink>
                <p className="mt-4 text-sm text-charcoal/65">Free assessment · About 3 minutes · Personalized results</p>
              </div>
              <p className="mt-6 text-sm text-charcoal/75 sm:hidden">Take our free 12-question temperament assessment and discover the personality patterns that make you uniquely you.</p>
              <ArchPortrait className="mx-auto mt-10 w-40 md:hidden" />
            </div>
            <div className="hidden pr-4 md:block">
              <ArchPortrait priority />
              <p className="mt-8 text-center font-serif text-lg italic text-forest/80">Know yourself. Love better.</p>
            </div>
          </Container>
        </section>

        {/* A */}
        <section className="border-t border-forest/10 py-20 sm:py-28">
          <Container narrow>
            <h2 className="text-3xl sm:text-5xl">Have you ever wondered why you are the way you are?</h2>
            <div className="mt-8 space-y-5 border-l border-gold pl-6 text-lg leading-[1.75]">
              <p>Why do you take charge while someone else prefers to observe? Why do some people make decisions quickly while others need time to think? Why do you react differently from your siblings, friends, or partner, even when you grew up in the same environment?</p>
              <p className="font-serif text-2xl italic leading-snug text-forest">Understanding your temperament can help you recognize patterns in the way you approach life.</p>
            </div>
          </Container>
        </section>

        {/* B */}
        <section className="bg-sage-100/70 py-20 sm:py-28">
          <Container>
            <h2 className="max-w-xl text-3xl sm:text-5xl">What you&apos;ll discover about yourself</h2>
            <div className="mt-12 grid gap-x-16 gap-y-10 sm:grid-cols-2">
              {DISCOVER.map(([t, d]) => (
                <article key={t} className="border-t border-forest/25 pt-5">
                  <h3 className="text-2xl">{t}</h3>
                  <p className="mt-2 max-w-sm text-charcoal/80">{d}</p>
                </article>
              ))}
            </div>
          </Container>
        </section>

        {/* C */}
        <section className="bg-forest py-20 text-cream sm:py-28">
          <Container>
            <h2 className="max-w-xl text-3xl !text-cream sm:text-5xl">Meet the four personality vibes</h2>
            <ul className="mt-12 divide-y divide-cream/20 border-y border-cream/20">
              {LIST.map((t) => (
                <li key={t.id} className="grid gap-2 py-7 sm:grid-cols-[1fr_1.2fr] sm:items-baseline sm:gap-10">
                  <div>
                    <h3 className="text-3xl !text-cream sm:text-4xl">{t.name}</h3>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.24em] text-cream/60">Associated with the {t.classical.toLowerCase()} temperament</p>
                  </div>
                  <p className="text-lg text-cream/90">{t.blurb}</p>
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-2xl text-sm text-cream/70">
              These are simplified, educational descriptions, not rigid personality boxes. Most people show characteristics of more than one temperament.
            </p>
          </Container>
        </section>

        {/* D */}
        <section className="py-20 sm:py-28">
          <Container className="grid items-center gap-12 md:grid-cols-[auto_1fr] md:gap-20">
            <Image src={site.brand.assets.badge} alt="Grace Notes: personality, self-development, confidence, relationships" width={320} height={320} className="mx-auto h-auto w-64 rounded-full md:w-80" />
            <div>
              <h2 className="text-3xl sm:text-5xl">Welcome to Grace Notes</h2>
              <GoldRule className="my-6" />
              <p className="font-serif text-2xl italic text-forest">I&apos;m here to help you understand yourself better.</p>
              <div className="mt-5 max-w-xl space-y-4">
                <p>At Grace Notes, we explore personality, temperament, human behavior, confidence, relationships, and personal growth.</p>
                <p>Because when you understand your natural patterns, you can make more intentional decisions, recognize your strengths, and work on the areas where you want to grow.</p>
                <p className="font-medium text-forest">This is a journey of self-awareness, not putting people in boxes.</p>
              </div>
            </div>
          </Container>
        </section>

        {/* E */}
        <section className="border-t border-forest/10 bg-cream-50 py-20 text-center sm:py-28">
          <Container narrow>
            <h2 className="text-3xl sm:text-5xl">Ready to discover your temperament?</h2>
            <p className="mx-auto mt-5 max-w-md text-lg">Take the free assessment and start understanding yourself on a deeper level.</p>
            <TrackedLink href="/test" event="landing_cta_click" where="final" className={`${btnPrimary} mt-9 w-full sm:w-auto`}>Take the free test</TrackedLink>
            <p className="mt-4 text-sm text-charcoal/65">Free assessment · About 3 minutes · Personalized results</p>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
