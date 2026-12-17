import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getReportByToken, scoresOf } from "@/lib/store/repo";
import { interpretScores } from "@/lib/quiz/scoring";
import { buildReport } from "@/lib/content/report";
import { TEMPERAMENT_INFO } from "@/lib/content/temperaments";
import { ScoreChart } from "@/components/ScoreChart";
import { Avatar, Container, GoldRule, SiteFooter, Wordmark, btnSecondary } from "@/components/ui";
import { ProductSection } from "@/components/ProductSection";
import { PageEvent } from "@/components/Track";
import { PrintButton } from "@/components/PrintButton";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your Temperament Report", robots: { index: false, follow: false } };

export default async function ReportPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const found = await getReportByToken(token);
  if (!found) notFound();
  const result = interpretScores(scoresOf(found.report));
  const report = buildReport(result, found.firstName);
  const primary = TEMPERAMENT_INFO[report.primary];

  return (
    <>
      <PageEvent name="report_view" />
      <header className="py-5 print:py-2"><Container className="flex items-center justify-between"><Wordmark /><PrintButton className={`${btnSecondary} print:hidden !min-h-[40px] !px-4 !text-xs`} /></Container></header>
      <main id="main">
        <section className="pb-10 pt-4 text-center">
          <Container narrow>
            <div className="flex justify-center print:hidden"><Avatar size={88} /></div>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-forest/70">Your personal temperament report</p>
            <h1 className="mt-3 text-4xl sm:text-6xl">{report.headline}</h1>
            <GoldRule className="mx-auto my-5" />
            <div className="flex flex-wrap justify-center gap-2">
              {primary.keywords.map((k) => <span key={k} className="rounded-full border border-forest/25 px-3 py-1 text-sm text-forest">{k}</span>)}
            </div>
          </Container>
        </section>

        <Container narrow className="divide-y divide-forest/15 border-y border-forest/15 pb-0 mb-16">
          {report.sections.map((s, i) => (
            <section key={s.id} id={s.id} className="report-section py-10 sm:py-12">
              <h2 className="text-2xl sm:text-4xl">{s.title}</h2>
              {s.id === "scores" ? (
                <div className="mt-6"><ScoreChart scores={report.scores} highlight={result.leading} />
                  <p className="mt-4 text-sm text-charcoal/75">Each answer awards one point to one temperament. The result shows where your answers clustered, not a measurement of who you are.</p></div>
              ) : null}
              {s.paragraphs?.map((p, j) => <p key={j} className={`mt-4 ${s.id === "welcome" && j === 0 ? "font-serif text-xl text-forest" : ""}`}>{p}</p>)}
              {s.bullets && (
                <ul className="mt-4 space-y-3">
                  {s.bullets.map((b, j) => <li key={j} className="flex gap-3"><span aria-hidden className="mt-3 h-px w-4 shrink-0 bg-forest/60" /><span>{b}</span></li>)}
                </ul>
              )}
              {s.numbered && (
                <ol className="mt-4 space-y-4">
                  {s.numbered.map((n, j) => <li key={j} className="flex gap-4"><span className="font-serif text-3xl leading-none text-forest">{j + 1}</span><span>{n}</span></li>)}
                </ol>
              )}
            </section>
          ))}

          <section className="report-section py-10 sm:py-12">
            <h2 className="text-2xl sm:text-4xl">Going further: the complete Grace Notes guide</h2>
            <p className="mt-4">This report is yours to keep. If you'd like a deeper, more practical version, <em>Your Temperament, Your Power</em> is our complete guide, with growth protocols for each temperament across confidence, work, money, relationships, and yourself. Details are just below.</p>
          </section>

          <p className="rounded-lg bg-sage-100/60 p-5 text-sm text-charcoal/80">{report.disclaimer}</p>
        </Container>

        <ProductSection where="report" />
      </main>
      <SiteFooter minimal />
    </>
  );
}
