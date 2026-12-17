import type { Metadata } from "next";
import { LegalLayout, Controller } from "@/components/LegalLayout";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function Privacy() {
  const r = site.retention;
  return (
    <LegalLayout title="Privacy Policy">
      <h2>1. Controller</h2>
      <Controller />
      {site.legal.dataProtectionContact && <p>Data protection contact: {site.legal.dataProtectionContact}</p>}

      <h2>2. What we process, why, and on what legal basis</h2>
      <ul>
        <li><strong>Quiz answers (no account needed).</strong> Your answers are kept in your browser&apos;s session storage so you can go back and so that progress survives a refresh. They are deleted when you close the tab. If you request a report, they are stored with your result (Art. 6(1)(b) GDPR, providing the report you requested).</li>
        <li><strong>Email address and first name (optional).</strong> To create and deliver your personal report and a private link to it (Art. 6(1)(b)). We send exactly one transactional email for each report request.</li>
        <li><strong>Optional marketing emails.</strong> Only if you tick the separate, unticked-by-default box <em>and</em> confirm via the link in a confirmation email (double opt-in), we send personal growth tips and information about our products (Art. 6(1)(a), consent). We store the consent wording, the time, and the confirmation time. You can withdraw consent at any time via the unsubscribe link in each email; withdrawal takes effect immediately.</li>
        <li><strong>Anonymous funnel statistics.</strong> Only if you click &ldquo;Accept analytics&rdquo; in the cookie banner (Art. 6(1)(a) GDPR and § 25 TDDDG) we store a random session ID in your browser and count anonymous events (e.g. &ldquo;quiz started&rdquo;, &ldquo;question 5 answered&rdquo;) and campaign tags (utm_source, utm_medium, utm_campaign, utm_content) in our own database. No IP address or user agent is stored with these events, and nothing is shared with advertising networks. If you decline, none of this happens.</li>
        <li><strong>Email delivery and click records.</strong> We log which emails were sent to you and whether you clicked report/product links, to run the service reliably and measure email performance (Art. 6(1)(f), legitimate interest; for marketing emails, together with your consent).</li>
        <li><strong>Technical data and spam protection.</strong> Servers temporarily process your IP address to deliver the site and limit abusive requests (Art. 6(1)(f)).</li>
      </ul>

      <h2>3. Browser storage</h2>
      <ul>
        <li><code>gn_quiz_v1</code> (session storage, strictly necessary): your quiz progress, until you close the tab.</li>
        <li><code>gn_consent_v1</code> (local storage, strictly necessary): remembers your cookie choice.</li>
        <li><code>gn_sid</code> (local storage, only after you accept analytics): random anonymous session ID.</li>
        <li><code>gn_utm</code> (session storage): campaign tags from the link you arrived through; only sent to us if you accepted analytics.</li>
      </ul>
      <p>You can change your choice at any time via &ldquo;Cookie settings&rdquo; in the footer. We self-host our fonts, so no data goes to font providers.</p>

      <h2>4. Recipients and processors</h2>
      <p>We use service providers who process data on our behalf under data processing agreements: [HOSTING PROVIDER, e.g. Vercel], [DATABASE PROVIDER, e.g. Supabase, region: ____], [EMAIL PROVIDER, e.g. Resend] for sending report and confirmation emails, and MailerLite for managing the newsletter list (only people who opted in and confirmed). [ADD: provider addresses, and the transfer mechanism for any transfer outside the EU/EEA, e.g. EU–US Data Privacy Framework or Standard Contractual Clauses.]</p>

      <h2>5. Retention</h2>
      <ul>
        <li>Unconfirmed marketing sign-ups: deleted after {r.unconfirmedMarketingLeadDays} days.</li>
        <li>Report-only requests (no marketing): deleted after {r.reportOnlyLeadDays} days.</li>
        <li>Confirmed subscribers: until you unsubscribe or ask us to delete your data.</li>
        <li>Anonymous analytics events: {r.eventDays} days.</li>
        <li>Consent records may be kept as needed to prove consent, until legal claims are time-barred. [Confirm with your adviser.]</li>
      </ul>

      <h2>6. Your rights</h2>
      <p>You have the right to access, rectification, erasure, restriction, data portability, and objection (Art. 15–21 GDPR), to withdraw consent at any time, and to lodge a complaint with a supervisory authority (in Germany, the authority of your federal state). To delete your data yourself, use <a href="/data-request">this page</a>. For other requests, contact us using the details above.</p>

      <h2>7. Security</h2>
      <p>Data is stored in access-restricted databases that are not reachable from the public internet client; reports are only accessible via an unguessable private link; connections use HTTPS.</p>

      <h2>8. Not a diagnosis</h2>
      <p>We do not process health data. The assessment is a self-reflection tool and its results are not medical or psychological diagnoses.</p>
    </LegalLayout>
  );
}
