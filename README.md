# Grace Notes: temperament quiz & sales funnel

Social bio link → landing page → 12-question temperament test → result preview → email capture → private personalized report → email nurture → guide sales page.
Next.js 15 (App Router) · TypeScript · Tailwind · Supabase (Postgres) · Resend (transactional email) · MailerLite (marketing list).

## 1. Run locally
```bash
npm install
cp .env.example .env.local     # then edit (APP_SECRET, ADMIN_PASSWORD at minimum)
npm run dev                    # http://localhost:3000
npm test                       # 48 unit/integration tests
npm run build && node scripts/e2e.mjs   # 44 real-browser funnel checks (mobile viewport)
```
Without Supabase the app uses a JSON file in `.data/` (development only; refused in production). Without an email provider, nothing is sent and the UI says so honestly; the report is still reachable through its private link.

## 2. Database (Supabase)
1. supabase.com → New project (choose an EU region).
2. SQL Editor → paste `supabase/schema.sql` → Run. Row Level Security is on with no policies, so the public key can access nothing.
3. Project Settings → API: copy **Project URL** → `SUPABASE_URL`, **service_role key** → `SUPABASE_SERVICE_ROLE_KEY` (server only, never `NEXT_PUBLIC_`).

## 3. Email
**Transactional (report, double-opt-in, nurture): Resend.** Create an account, verify your sending domain, create an API key. Set `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, `EMAIL_FROM`. To use another service, implement `EmailProvider` in `src/lib/email/provider.ts`.

**Marketing list: MailerLite.** Contacts are added only after they ticked the optional box AND clicked our confirmation link. Two modes:
- `MAILERLITE_API_KEY` (+ `MAILERLITE_GROUP_ID`): also syncs unsubscribes and deletions.
- No key: uses your hosted-form endpoint (`MAILERLITE_ACCOUNT_ID=2782954`, `MAILERLITE_FORM_ID=207099133621700429`, already in `.env.example`). Cannot sync unsubscribes back.

In MailerLite, turn **off** its own double opt-in for that form/group (people have already confirmed with us), otherwise they confirm twice.

The 5-email nurture sequence is sent by this app (daily cron, `vercel.json`). Edit subjects, timing and copy in `src/lib/email/sequence.ts`. Do not also build the same sequence in MailerLite or people get it twice.

## 4. Brand assets
Replace files in `public/brand/`: `grace-notes-badge.webp` (your supplied logo badge), `avatar.webp` and `portrait.webp` (crops of it), `product-mockup.svg` (**placeholder**, upload your real cover mockup). Header text "Grace Notes" is typographic; your badge appears as the logo image.

## 5. Purchase link
Set `NEXT_PUBLIC_PURCHASE_URL`. Until then `/guide` says the guide isn't available yet and nurture emails 5 and 6 are paused. No price, discount or testimonial appears anywhere.

## 6. Legal details (required before launch)
Fill `NEXT_PUBLIC_LEGAL_*` and `NEXT_PUBLIC_CONTACT_EMAIL`. Pages `/privacy`, `/terms`, `/contact`, `/impressum` are **draft templates, not legal advice**; have them reviewed. Complete the bracketed processor list in the privacy policy.

## 7. Deploy (Vercel, HTTPS automatic)
1. Push this folder to GitHub → vercel.com → Add New Project → import.
2. Add every variable from `.env.example` (Production). Set `NEXT_PUBLIC_SITE_URL` to your final `https://` domain.
3. Deploy. Cron jobs from `vercel.json` start automatically (add a retention cron for `/api/cron/retention` weekly if you want automatic purges).
4. Domain: Project → Settings → Domains → add yours, then set the DNS records Vercel shows (A record `76.76.21.21` for the apex or a CNAME for `www`). HTTPS certificates are issued automatically.

## 8. Bio links
Use `https://your-domain.com/?utm_source=tiktok&utm_medium=bio&utm_campaign=launch` (use `instagram`, `youtube` as source). UTMs are recorded only for visitors who accepted analytics.

## Admin & privacy tools
`/admin` (user `admin`, password `ADMIN_PASSWORD`): funnel metrics (each with numerator and denominator), launch checklist, leads. `GET /api/admin/export?email=` exports one person's data; `POST /api/admin/delete` erases it. Visitors can self-delete at `/data-request`.

## How consent works
Report delivery (Art. 6(1)(b)) is separate from marketing (Art. 6(1)(a)). The checkbox is never pre-ticked. A marketing request stays `pending` until the emailed link is clicked on a confirmation page (POST, so mail scanners can't confirm). Consent wording, timestamps and unsubscribes are logged in `consent_log`. Unsubscribe is instant, with RFC 8058 one-click headers.

## Launch checklist
- [ ] Supabase created, schema run, keys set
- [ ] Resend domain verified, key set; send yourself a test report
- [ ] MailerLite DOI turned off for the form/group; test opt-in end to end
- [ ] `APP_SECRET`, `ADMIN_PASSWORD`, `CRON_SECRET` set to long random values
- [ ] Legal details filled in; privacy/terms/impressum reviewed by a lawyer
- [ ] Real cover mockup uploaded; purchase URL set
- [ ] Custom domain connected, `NEXT_PUBLIC_SITE_URL` updated, HTTPS works
- [ ] Take the test on your phone; open `/admin` and confirm all checks are green
- [ ] Add link to TikTok / Instagram / YouTube bios

## Not verified yet
Supabase, Resend and MailerLite integrations are written but untested against live accounts (no credentials here). Everything else is covered by the tests above.
