import type { Metadata } from "next";
import { LegalLayout } from "@/components/LegalLayout";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Impressum" };

export default function Impressum() {
  const l = site.legal;
  return (
    <LegalLayout title="Impressum">
      <h2>Angaben gemäß § 5 DDG</h2>
      <p>{l.businessName}<br />{l.street}<br />{l.city}<br />{l.country}</p>
      {l.representative && <p>Vertreten durch: {l.representative}</p>}
      <h2>Kontakt</h2>
      <p>E-Mail: {l.email}{l.phone ? <><br />Telefon: {l.phone}</> : null}</p>
      {l.vatId && <p>Umsatzsteuer-ID: {l.vatId}</p>}
      {l.registry && <p>Registereintrag: {l.registry}</p>}
      <p className="text-sm">Please ensure this Impressum contains every detail required for your legal form (e.g. Handelsregister, Umsatzsteuer-ID, Aufsichtsbehörde). A lawyer or the IHK can confirm what applies to you.</p>
    </LegalLayout>
  );
}
