import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { AR_PAGES, AR_SERVICES, arMeta } from "@/lib/ar/content";
import { ArHero, ArIntro, ArFeatures, ArRoutes, ArFleetStrip, ArFaqs, ArCta, ArSectionHeading } from "@/components/ar/ArSections";

const page = AR_PAGES.home;

export const metadata: Metadata = arMeta(page);

const STEPS = [
  { n: "1", t: "أرسل تفاصيل رحلتك", d: "عبر نموذج الحجز أو واتساب: مكان الانطلاق والوجهة والتاريخ وعدد الركاب." },
  { n: "2", t: "استلم عرض السعر", d: "نرسل لك سعرًا ثابتًا وتأكيد الحجز خلال دقائق، بدون رسوم مخفية." },
  { n: "3", t: "استمتع برحلتك", d: "يصل السائق في الموعد، ونرسل لك اسمه ورقمه قبل الرحلة." },
];

const CITIES = [
  { name: "مكة المكرمة", href: "/ar/makkah/" },
  { name: "المدينة المنورة", href: "/ar/madinah/" },
  { name: "جدة", href: "/ar/jeddah/" },
  { name: "الطائف", href: "/ar/taif/" },
  { name: "من جدة إلى مكة", href: "/ar/jeddah-to-makkah-taxi/" },
  { name: "من مكة إلى المدينة", href: "/ar/makkah-to-madinah-taxi/" },
  { name: "الرياض", href: "/ar/riyadh-taxi/" },
  { name: "الدمام", href: "/ar/dammam/" },
  { name: "الخبر", href: "/ar/al-khobar/" },
  { name: "الجبيل", href: "/ar/jubail/" },
  { name: "الأحساء", href: "/ar/al-ahsa/" },
  { name: "العلا", href: "/ar/alula/" },
  { name: "تبوك", href: "/ar/tabuk/" },
  { name: "أبها", href: "/ar/abha/" },
  { name: "جازان", href: "/ar/jazan/" },
  { name: "نجران", href: "/ar/najran/" },
  { name: "حائل", href: "/ar/hail/" },
  { name: "القصيم", href: "/ar/qassim/" },
  { name: "ينبع", href: "/ar/yanbu/" },
  { name: "مطار الرياض", href: "/ar/riyadh/airport-taxi/" },
  { name: "مطار الدمام", href: "/ar/dammam/airport-taxi/" },
  { name: "مطار الطائف", href: "/ar/taif/airport-taxi/" },
];

export default function ArabicHome() {
  return (
    <>
      <ArHero eyebrow={page.eyebrow} h1={page.h1} lead={page.lead} image={page.image} />

      <section className="container mx-auto px-4 lg:px-8 py-16 md:py-20">
        <ArSectionHeading kicker="خدماتنا" title="كل ما تحتاجه للتنقل في المملكة" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {AR_SERVICES.slice(0, 6).map((s) => (
            <div key={s.title} className="rounded-xl border border-white/10 bg-white/[0.02] p-6">
              <h3 className="text-white text-xl mb-2">{s.title}</h3>
              <p className="text-white/65 leading-8">{s.text}</p>
            </div>
          ))}
        </div>
        <Link href="/ar/services/" className="inline-flex items-center gap-1 text-luxury-gold hover:underline mt-8">
          جميع الخدمات <ChevronLeft className="w-4 h-4" />
        </Link>
      </section>

      {page.routes && <ArRoutes routes={page.routes} />}

      <section className="bg-white/[0.02] border-y border-white/10">
        <div className="container mx-auto px-4 lg:px-8 py-16 md:py-20">
          <ArSectionHeading kicker="طريقة الحجز" title="احجز في ثلاث خطوات" />
          <ol className="grid md:grid-cols-3 gap-5">
            {STEPS.map((s) => (
              <li key={s.n} className="rounded-xl border border-white/10 bg-luxury-black p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-luxury-gold text-black font-bold mb-4">{s.n}</span>
                <h3 className="text-white text-xl mb-2">{s.t}</h3>
                <p className="text-white/65 leading-8">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <ArIntro heading={page.intro.heading} paragraphs={page.intro.paragraphs} />
      <ArFleetStrip />
      <ArFeatures items={page.features} />

      <section className="container mx-auto px-4 lg:px-8 pt-16 md:pt-20">
        <ArSectionHeading kicker="مدن نخدمها" title="تاكسي في أهم مدن المملكة" />
        <div className="flex flex-wrap gap-3">
          {CITIES.map((c) => (
            <Link key={c.href} href={c.href} className="px-5 py-3 rounded-full border border-white/15 text-white hover:border-luxury-gold hover:text-luxury-gold">
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      <ArFaqs faqs={page.faqs} />
      <ArCta />
    </>
  );
}
