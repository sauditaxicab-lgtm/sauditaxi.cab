import type { Metadata } from "next";
import Link from "next/link";
import { AR_SERVICES, AR_SIMPLE, AR_POPULAR_ROUTES, arMeta } from "@/lib/ar/content";
import { ArHero, ArRoutes, ArCta, ArBreadcrumbSchema } from "@/components/ar/ArSections";

export const metadata: Metadata = arMeta(AR_SIMPLE.services);

export default function Page() {
  return (
    <>
      <ArBreadcrumbSchema items={[{ name: "الرئيسية", path: "/ar/" }, { name: "الخدمات", path: "/ar/services/" }]} />
      <ArHero eyebrow="خدماتنا" h1="خدمات النقل في المملكة العربية السعودية"
        lead="من استقبال المطار إلى جولات الزيارة والرحلات بين المدن، نوفر لك سائقًا محترفًا وسيارة مناسبة لكل احتياج."
        image="/chauffeur_service.png" />
      <section className="container mx-auto px-4 lg:px-8 py-16 md:py-20">
        <div className="grid md:grid-cols-2 gap-5">
          {AR_SERVICES.map((s, i) => (
            <article key={s.title} className="rounded-xl border border-white/10 bg-white/[0.02] p-7">
              <span className="text-luxury-gold font-bold">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="text-white text-2xl mt-2 mb-3">{s.title}</h2>
              <p className="text-white/70 leading-8 mb-5">{s.text}</p>
              <Link href="/ar/booking/" className="text-luxury-gold hover:underline">احجز هذه الخدمة</Link>
            </article>
          ))}
        </div>
      </section>
      <ArRoutes routes={AR_POPULAR_ROUTES} />
      <ArCta />
    </>
  );
}
