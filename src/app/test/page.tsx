import type { Metadata } from "next";
import Quiz from "@/components/Quiz";
import { SiteFooter } from "@/components/ui";

export const metadata: Metadata = { title: "Free Temperament Test", description: "12 questions, about 3 minutes. Discover your natural temperament." };

export default function TestPage() {
  return (
    <>
      <Quiz />
      <SiteFooter minimal />
    </>
  );
}
