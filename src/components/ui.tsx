import Link from "next/link";
import Image from "next/image";
import { site } from "@/config/site";
import { CookieSettingsButton } from "./CookieBanner";

export const btnPrimary =
  "inline-flex items-center justify-center gap-3 rounded-full bg-forest px-8 py-4 text-[13px] font-medium uppercase tracking-[0.18em] text-cream transition-colors hover:bg-forest-700 after:content-['→'] after:text-base after:tracking-normal after:transition-transform hover:after:translate-x-1 min-h-[52px] text-center";
export const btnSecondary =
  "inline-flex items-center justify-center rounded-full border border-forest/60 px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-forest transition-colors hover:bg-sage-100 min-h-[44px]";

export function Wordmark({ className = "" }: { className?: string }) {
  // Typographic header mark only. Your real logo/badge artwork appears as the image on the page.
  return (
    <Link href="/" className={`font-serif text-xl tracking-wide text-forest ${className}`} aria-label="Grace Notes home">
      Grace <span className="italic">Notes</span>
    </Link>
  );
}

export function GoldRule({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`h-px w-16 bg-gold ${className}`} />;
}

export function Avatar({ size = 120, className = "", priority = false }: { size?: number; className?: string; priority?: boolean }) {
  return (
    <Image
      src={site.brand.assets.avatar}
      alt="Grace Notes host"
      width={size}
      height={size}
      priority={priority}
      className={`rounded-full object-cover ring-1 ring-gold ring-offset-4 ring-offset-cream ${className}`}
    />
  );
}

/** Signature: an arched portrait with a hairline gold outline offset behind it (echoes the arched windows in the brand references). */
export function ArchPortrait({ className = "", priority = false }: { className?: string; priority?: boolean }) {
  return (
    <div className={`relative ${className}`}>
      <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 rounded-t-[999px] border border-gold" />
      <Image src="/brand/portrait.webp" alt="Grace Notes host" width={800} height={1000} priority={priority} className="relative h-auto w-full rounded-t-[999px] object-cover" />
    </div>
  );
}

export function Container({ children, className = "", narrow = false }: { children: React.ReactNode; className?: string; narrow?: boolean }) {
  return <div className={`mx-auto w-full px-5 sm:px-8 ${narrow ? "max-w-2xl" : "max-w-5xl"} ${className}`}>{children}</div>;
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-forest/70">{children}</p>;
}

export function SiteFooter({ minimal = false }: { minimal?: boolean }) {
  const links = [
    ["/privacy", "Privacy Policy"],
    ["/terms", "Terms & Conditions"],
    ["/contact", "Contact"],
    ["/impressum", "Impressum"],
    ["/data-request", "Delete my data"],
  ];
  return (
    <footer className="border-t border-cream-200 bg-cream py-10 text-sm text-charcoal/80 print:hidden">
      <Container className="flex flex-col items-center gap-5 text-center">
        {!minimal && <Wordmark />}
        <nav aria-label="Legal" className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="underline-offset-4 hover:underline">{label}</Link>
          ))}
          <CookieSettingsButton className="underline-offset-4 hover:underline" />
        </nav>
        <p className="max-w-xl text-xs leading-relaxed text-charcoal/65">
          Grace Notes is a self-reflection tool based on a simplified four-temperament framework. It is not a clinical diagnosis or a
          scientifically validated psychological assessment.
        </p>
        <p className="text-xs text-charcoal/55">© {new Date().getFullYear()} Grace Notes</p>
      </Container>
    </footer>
  );
}
