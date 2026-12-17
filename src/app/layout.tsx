import type { Metadata, Viewport } from "next";
import "./globals.css";
import { site } from "@/config/site";
import { CookieBanner } from "@/components/CookieBanner";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `Free Temperament Test | ${site.name}`, template: `%s | ${site.name}` },
  description:
    "Take the free 12-question temperament assessment and discover the personality patterns that influence your confidence, relationships, work, and money habits.",
  applicationName: site.name,
  openGraph: {
    type: "website",
    siteName: site.name,
    title: "Why Do You Think, Feel, and React the Way You Do?",
    description: "Free 12-question temperament assessment · About 3 minutes · Personalized results",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Grace Notes: Understand Yourself. Unlock Your Potential." }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
  icons: { icon: "/icon.png", apple: "/icon.png" },
};

export const viewport: Viewport = { themeColor: "#F5EFE4", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded focus:bg-forest focus:px-4 focus:py-2 focus:text-cream">
          Skip to content
        </a>
        {children}
        <CookieBanner />
      </body>
    </html>
  );
}
