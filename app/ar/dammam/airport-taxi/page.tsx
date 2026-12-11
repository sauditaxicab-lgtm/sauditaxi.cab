import type { Metadata } from "next";
import { arMeta } from "@/lib/ar/content";
import { getArPage } from "@/lib/ar/cities";
import { ArLandingPage } from "@/components/ar/ArLandingPage";

const page = getArPage("/dammam/airport-taxi");

export const metadata: Metadata = arMeta(page);

export default function Page() {
  return <ArLandingPage page={page} />;
}
