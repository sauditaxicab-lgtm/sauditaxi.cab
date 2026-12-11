import type { Metadata } from "next";
import { Suspense } from "react";
import { ShieldCheck, Clock, BadgeCheck } from "lucide-react";
import { AR_SIMPLE, arMeta } from "@/lib/ar/content";
import { ArBookingForm } from "@/components/ar/ArBookingForm";
import { ArBreadcrumbSchema } from "@/components/ar/ArSections";

export const metadata: Metadata = arMeta(AR_SIMPLE.booking);

const POINTS = [
  { Icon: BadgeCheck, t: "سعر ثابت قبل الرحلة", d: "بدون عداد وبدون رسوم مخفية." },
  { Icon: Clock, t: "تأكيد خلال دقائق", d: "نرد على طلبك عبر واتساب على مدار الساعة." },
  { Icon: ShieldCheck, t: "سائقون مرخصون", d: "سيارات حديثة ونظيفة ومكيفة." },
];

export default function Page() {
  return (
    <>
      <ArBreadcrumbSchema items={[{ name: "الرئيسية", path: "/ar/" }, { name: "احجز تاكسي", path: "/ar/booking/" }]} />
      <section className="container mx-auto px-4 lg:px-8 py-12 md:py-16">
        <div className="max-w-3xl mb-10">
          <p className="text-luxury-gold font-semibold mb-2">الحجز</p>
          <h1 className="text-white text-[32px] sm:text-5xl leading-[1.35] mb-4">احجز تاكسي في السعودية</h1>
          <p className="text-white/70 text-lg leading-9">أرسل تفاصيل رحلتك وسنرسل لك عرض السعر وتأكيد الحجز على واتساب.</p>
        </div>
        <div className="grid lg:grid-cols-[1.6fr_1fr] gap-8 items-start">
          <Suspense fallback={<div className="h-[640px] rounded-2xl border border-white/10 bg-white/[0.03]" />}>
            <ArBookingForm />
          </Suspense>
          <aside className="grid gap-4">
            {POINTS.map(({ Icon, t, d }) => (
              <div key={t} className="rounded-xl border border-white/10 bg-white/[0.02] p-5 flex gap-4">
                <Icon className="w-7 h-7 text-luxury-gold shrink-0" />
                <div>
                  <h2 className="text-white text-lg mb-1">{t}</h2>
                  <p className="text-white/65">{d}</p>
                </div>
              </div>
            ))}
          </aside>
        </div>
      </section>
    </>
  );
}
