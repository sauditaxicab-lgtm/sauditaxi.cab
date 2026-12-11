import type { ArPage } from "@/lib/ar/content";
import { ArHero, ArIntro, ArFeatures, ArRoutes, ArFleetStrip, ArFaqs, ArCta, ArBreadcrumbSchema } from "./ArSections";

/** Shared template for the Arabic city and route pages. */
export function ArLandingPage({ page }: { page: ArPage }) {
  return (
    <>
      {page.slug && (
        <ArBreadcrumbSchema items={[{ name: "الرئيسية", path: "/ar/" }, { name: page.eyebrow, path: `/ar${page.slug}/` }]} />
      )}
      <ArHero eyebrow={page.eyebrow} h1={page.h1} lead={page.lead} image={page.image} />
      <ArIntro heading={page.intro.heading} paragraphs={page.intro.paragraphs} />
      <ArFeatures items={page.features} />
      {page.routes && <ArRoutes routes={page.routes} />}
      <ArFleetStrip />
      <ArFaqs faqs={page.faqs} />
      <ArCta />
    </>
  );
}
