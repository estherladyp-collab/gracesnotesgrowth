import type { Metadata } from "next";
import { LegalLayout, Controller } from "@/components/LegalLayout";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  const l = site.legal;
  return (
    <LegalLayout title="Contact">
      <p>Questions about your report, your data, or Grace Notes? Write to us:</p>
      <p><a href={`mailto:${l.email}`}>{l.email}</a></p>
      <Controller />
      <p>To delete your data, use <a href="/data-request">this page</a>. To stop emails, use the unsubscribe link at the bottom of any email.</p>
    </LegalLayout>
  );
}
