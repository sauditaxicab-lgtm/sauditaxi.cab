import type { Metadata } from "next";
import { AR_SIMPLE, AR_PAGES, arMeta } from "@/lib/ar/content";
import { ArHero, ArIntro, ArFeatures, ArCta, ArBreadcrumbSchema } from "@/components/ar/ArSections";

export const metadata: Metadata = arMeta(AR_SIMPLE.about);

const VALUES = [
  { t: "الأمانة", d: "سعر واضح ومتفق عليه مسبقًا، وما نتفق عليه هو ما تدفعه." },
  { t: "الالتزام بالمواعيد", d: "نصل قبل الموعد، ونتابع رحلتك الجوية حتى لا تنتظر." },
  { t: "خدمة ضيوف الرحمن", d: "نعتبر خدمة المعتمرين والحجاج شرفًا ومسؤولية." },
];

export default function Page() {
  return (
    <>
      <ArBreadcrumbSchema items={[{ name: "الرئيسية", path: "/ar/" }, { name: "من نحن", path: "/ar/about/" }]} />
      <ArHero eyebrow="من نحن" h1="سعودي تاكسي: خدمة نقل يثق بها ضيوف الرحمن"
        lead="شركة نقل مقرها مكة المكرمة، نخدم المعتمرين والحجاج والزوار والعائلات في جميع أنحاء المملكة."
        image="/chauffeur_service.png" />
      <ArIntro heading="قصتنا" paragraphs={[
        "بدأنا بهدف بسيط: أن يصل كل معتمر إلى الحرم بسلام وراحة، دون قلق من الأسعار أو المواعيد. اليوم نخدم آلاف المسافرين سنويًا من مختلف دول العالم.",
        "يتكون فريقنا من سائقين محترفين يعرفون مكة والمدينة وجدة والطائف جيدًا، ويتحدثون العربية والإنجليزية والأردية، ليتواصلوا معك بسهولة.",
      ]} />
      <section className="container mx-auto px-4 lg:px-8 pb-16 md:pb-20">
        <div className="grid md:grid-cols-3 gap-5">
          {VALUES.map((v) => (
            <div key={v.t} className="rounded-xl border border-white/10 bg-white/[0.02] p-6">
              <h2 className="text-luxury-gold text-2xl mb-2">{v.t}</h2>
              <p className="text-white/70 leading-8">{v.d}</p>
            </div>
          ))}
        </div>
      </section>
      <ArFeatures items={AR_PAGES.home.features} />
      <div className="pt-16" />
      <ArCta />
    </>
  );
}
