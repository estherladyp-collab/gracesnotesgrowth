import type { Metadata } from "next";
import { LegalLayout, Controller } from "@/components/LegalLayout";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function Terms() {
  return (
    <LegalLayout title="Terms & Conditions">
      <h2>1. Who we are</h2>
      <Controller />
      <h2>2. What Grace Notes is</h2>
      <p>The Grace Notes temperament assessment and report are free self-reflection tools based on a simplified four-temperament framework. They are for general information and personal reflection only. They are not a clinical diagnosis, not a scientifically validated psychological assessment, and not medical, psychological, therapeutic, legal, or financial advice. If you are struggling, please speak to a qualified professional.</p>
      <h2>3. Using the service</h2>
      <p>You may use the assessment for personal, non-commercial purposes. Your report link is private to you; please don&apos;t share it if you don&apos;t want others to see your results. Don&apos;t misuse the service (for example, automated submissions or attempts to access other people&apos;s reports).</p>
      <h2>4. Free report and optional emails</h2>
      <p>Your report is provided free of charge. Receiving it never depends on subscribing to marketing emails. Marketing emails are only sent if you opt in and confirm by email, and you can unsubscribe at any time.</p>
      <h2>5. Paid products</h2>
      <p>Paid digital products (such as the guide &ldquo;Your Temperament, Your Power&rdquo;) are sold through a separate checkout, which will present its own price, terms, and withdrawal information. [ADD: terms for digital products, including right of withdrawal information for EU consumers. Have this reviewed.]</p>
      <h2>6. Liability</h2>
      <p>[ADD: liability clause. Have this written or reviewed by a lawyer; German law restricts what can be excluded.]</p>
      <h2>7. Changes and governing law</h2>
      <p>[ADD: change clause, governing law and jurisdiction.]</p>
    </LegalLayout>
  );
}
