import type { Metadata } from "next";
import { AR_PAGES, arMeta } from "@/lib/ar/content";
import { ArLandingPage } from "@/components/ar/ArLandingPage";

const page = AR_PAGES.makkahMadinah;

export const metadata: Metadata = arMeta(page);

export default function Page() {
  return <ArLandingPage page={page} />;
}
