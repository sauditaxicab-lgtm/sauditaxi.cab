import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Users, Briefcase } from "lucide-react";
import { AR_FLEET, AR_SIMPLE, arMeta } from "@/lib/ar/content";
import { ArHero, ArCta, ArBreadcrumbSchema } from "@/components/ar/ArSections";

export const metadata: Metadata = arMeta(AR_SIMPLE.fleet);

export default function Page() {
  return (
    <>
      <ArBreadcrumbSchema items={[{ name: "الرئيسية", path: "/ar/" }, { name: "الأسطول", path: "/ar/fleet/" }]} />
      <ArHero eyebrow="أسطولنا" h1="سيارات حديثة من 4 إلى 17 راكبًا"
        lead="جميع سياراتنا نظيفة ومكيفة ويتم صيانتها بانتظام. اختر السيارة المناسبة لعدد الركاب والأمتعة."
        image="/city_night_luxury_bg.png" />
      <section className="container mx-auto px-4 lg:px-8 py-16 md:py-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {AR_FLEET.map((v) => (
            <article key={v.name} className="rounded-xl border border-white/10 bg-white/[0.02] p-6 flex flex-col">
              <div className="relative aspect-[16/9] mb-5">
                <Image src={v.image} alt={v.name} fill className="object-contain" sizes="(max-width:768px) 100vw, 33vw" />
              </div>
              <h2 className="text-white text-2xl mb-3">{v.name}</h2>
              <div className="flex gap-5 text-white/70 mb-4">
                <span className="inline-flex items-center gap-2"><Users className="w-4 h-4 text-luxury-gold" />{v.seats}</span>
                <span className="inline-flex items-center gap-2"><Briefcase className="w-4 h-4 text-luxury-gold" />{v.bags}</span>
              </div>
              <p className="text-white/65 leading-8 mb-6 flex-grow">{v.use}</p>
              <Link href={`/ar/booking/?vehicle=${encodeURIComponent(v.name)}`}
                className="inline-flex h-11 items-center justify-center rounded-full bg-luxury-gold text-black font-bold hover:brightness-110">
                احجز هذه السيارة
              </Link>
            </article>
          ))}
        </div>
      </section>
      <ArCta />
    </>
  );
}
