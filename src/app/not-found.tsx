import Link from "next/link";
import { Container, SiteFooter, Wordmark, btnPrimary } from "@/components/ui";

export default function NotFound() {
  return (
    <>
      <main id="main" className="py-24 text-center">
        <Container narrow>
          <Wordmark />
          <h1 className="mt-10 text-4xl">We couldn&apos;t find that page</h1>
          <p className="mt-4">The link may have expired or been mistyped.</p>
          <Link href="/" className={`${btnPrimary} mt-8`}>Back to Grace Notes</Link>
        </Container>
      </main>
      <SiteFooter minimal />
    </>
  );
}
