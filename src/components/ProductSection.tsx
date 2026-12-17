import Image from "next/image";
import { site } from "@/config/site";
import { Container, Eyebrow, GoldRule, btnPrimary } from "./ui";
import { TrackedLink } from "./Track";

const BENEFITS = [
  "Understand how your temperament may influence your confidence and decisions.",
  "Recognize patterns in work, money, and relationships.",
  "Follow a practical 30-day growth plan built around your natural tendencies.",
];

export function ProductSection({ where }: { where: string }) {
  return (
    <section className="bg-forest py-14 text-cream print:hidden sm:py-20" aria-labelledby="prod-h">
      <Container className="grid items-center gap-10 md:grid-cols-[1fr_auto]">
        <div>
          <Eyebrow>{site.product.name}</Eyebrow>
          <h2 id="prod-h" className="mt-3 text-3xl !text-cream sm:text-4xl">Ready to Go Beyond Understanding Yourself?</h2>
          <GoldRule className="my-5" />
          <p className="text-cream/90">Your free report is just the beginning.</p>
          <p className="mt-3 text-cream/90">
            Your temperament can help you understand your natural tendencies. But knowing yourself is only the first step. <em>{site.product.name}</em> helps you turn self-awareness into practical growth.
          </p>
          <ul className="mt-6 space-y-3">
            {BENEFITS.map((b) => (
              <li key={b} className="flex gap-3"><span aria-hidden className="mt-1 text-gold">✦</span><span>{b}</span></li>
            ))}
          </ul>
          <TrackedLink href="/guide" event="product_cta_click" where={where} className={`${btnPrimary} mt-8 !bg-cream !text-forest hover:!bg-cream-200 w-full sm:w-auto`}>
            Discover your full guide
          </TrackedLink>
        </div>
        <div className="mx-auto w-48 sm:w-56 md:w-64">
          <Image src={site.brand.assets.productMockup} alt={`${site.product.name} (cover mockup placeholder)`} width={400} height={520} className="h-auto w-full rounded-md shadow-2xl" unoptimized />
        </div>
      </Container>
    </section>
  );
}
