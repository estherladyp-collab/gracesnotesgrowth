/**
 * Central configuration for Grace Notes.
 * Everything you are likely to change lives here or in environment variables (see .env.example).
 * NEXT_PUBLIC_* values are visible in the browser. Never put secrets in them.
 */

const env = (k: string, fallback = "") => process.env[k] ?? fallback;

export const site = {
  name: "Grace Notes",
  tagline: "Understand Yourself. Unlock Your Potential.",
  coreMessage: "I'm here to help you understand yourself better.",
  /** Public base URL, no trailing slash. Set NEXT_PUBLIC_SITE_URL in production. */
  url: env("NEXT_PUBLIC_SITE_URL", "http://localhost:3000").replace(/\/$/, ""),
  locale: "en",

  brand: {
    colors: {
      forest: "#244331",
      cream: "#F5EFE4",
      gold: "#C6A66B",
      charcoal: "#343A35",
      sage: "#A9B6A1",
    },
    /** Files live in /public/brand. Replace them to change the artwork. */
    assets: {
      badge: "/brand/grace-notes-badge.webp", // your supplied logo + avatar badge
      avatar: "/brand/avatar.webp", // cropped from the badge
      productMockup: "/brand/product-mockup.svg", // PLACEHOLDER, replace with real cover mockup
    },
  },

  social: {
    tiktok: env("NEXT_PUBLIC_TIKTOK_URL"),
    instagram: env("NEXT_PUBLIC_INSTAGRAM_URL"),
    youtube: env("NEXT_PUBLIC_YOUTUBE_URL"),
  },

  product: {
    name: "Your Temperament, Your Power",
    subtitle: "Build confidence in work, money, love and yourself with the nature you already have.",
    format: "80-page PDF guide",
    /** Set NEXT_PUBLIC_PURCHASE_URL when your checkout is ready. Pricing is deliberately not shown anywhere. */
    get purchaseUrl() {
      return process.env.NEXT_PUBLIC_PURCHASE_URL ?? "";
    },
  },

  /**
   * Legal details. Fill in via env vars. Nothing here is invented.
   * German law (§ 5 DDG) requires a complete Impressum for commercial sites. Have all legal texts reviewed.
   */
  legal: {
    businessName: env("NEXT_PUBLIC_LEGAL_NAME", "[YOUR LEGAL NAME / COMPANY NAME]"),
    representative: env("NEXT_PUBLIC_LEGAL_REPRESENTATIVE", "[AUTHORISED REPRESENTATIVE, if applicable]"),
    street: env("NEXT_PUBLIC_LEGAL_STREET", "[STREET AND NUMBER]"),
    city: env("NEXT_PUBLIC_LEGAL_CITY", "[POSTCODE AND CITY]"),
    country: env("NEXT_PUBLIC_LEGAL_COUNTRY", "Germany"),
    email: env("NEXT_PUBLIC_CONTACT_EMAIL", "[YOUR CONTACT EMAIL]"),
    phone: env("NEXT_PUBLIC_LEGAL_PHONE"),
    vatId: env("NEXT_PUBLIC_LEGAL_VAT_ID"), // USt-IdNr., if you have one
    registry: env("NEXT_PUBLIC_LEGAL_REGISTRY"), // Handelsregister, if registered
    dataProtectionContact: env("NEXT_PUBLIC_DPO_CONTACT"),
  },

  /** Retention policy in days. Enforced by /api/cron/retention. */
  retention: {
    unconfirmedMarketingLeadDays: Number(env("RETENTION_UNCONFIRMED_DAYS", "90")),
    reportOnlyLeadDays: Number(env("RETENTION_REPORT_ONLY_DAYS", "365")),
    eventDays: Number(env("RETENTION_EVENT_DAYS", "400")),
  },

  analytics: {
    /** First-party, cookie-less-until-consent funnel analytics. Stored in your own database. */
    enabled: env("NEXT_PUBLIC_ANALYTICS_ENABLED", "true") !== "false",
  },

  /** Cloudflare Turnstile (optional spam protection). */
  turnstileSiteKey: env("NEXT_PUBLIC_TURNSTILE_SITE_KEY"),
} as const;

export const isPurchaseConfigured = () => Boolean(site.product.purchaseUrl);

export const legalIsComplete = () =>
  !Object.values({
    a: site.legal.businessName,
    b: site.legal.street,
    c: site.legal.city,
    d: site.legal.email,
  }).some((v) => v.startsWith("["));
