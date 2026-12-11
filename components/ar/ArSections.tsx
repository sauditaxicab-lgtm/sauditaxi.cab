import Image from "next/image";
import Link from "next/link";
import { Phone, ShieldCheck, Clock, Plane, BadgeCheck, ChevronLeft } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { BUSINESS_CONFIG, contactHelpers } from "@/lib/constants";
import { AR_FLEET, AR_BASE, type ArFaq, type ArFeature, type ArRoute } from "@/lib/ar/content";

const WA_MSG = "السلام عليكم، أريد حجز تاكسي";
const FEATURE_ICONS = [ShieldCheck, Clock, Plane, BadgeCheck];

export function ArHero({ eyebrow, h1, lead, image }: { eyebrow: string; h1: string; lead: string; image: string }) {
  return (
    <section className="relative overflow-hidden">
      <Image src={image} alt="" fill priority className="object-cover object-center" sizes="100vw" />
      <div className="absolute inset-0 bg-black/70" />
      <div className="absolute inset-0 bg-gradient-to-t from-luxury-black via-transparent to-black/60" />
      <div className="relative container mx-auto px-4 lg:px-8 py-20 md:py-28">
        <div className="max-w-3xl">
          <span className="inline-block px-3 py-1.5 rounded-sm bg-luxury-gold text-black text-sm font-bold mb-6">{eyebrow}</span>
          <h1 className="text-white text-[32px] sm:text-5xl lg:text-[56px] leading-[1.35] mb-6">{h1}</h1>
          <p className="text-white/80 text-lg md:text-xl leading-9 mb-9 max-w-2xl">{lead}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/ar/booking/" className="inline-flex h-12 items-center px-7 rounded-full bg-luxury-gold text-black font-bold hover:brightness-110">
              احجز رحلتك الآن
            </Link>
            <a href={contactHelpers.getWhatsAppUrl(WA_MSG)} target="_blank" rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 px-6 rounded-full bg-[#25D366] text-white font-semibold hover:bg-[#1ebe5a]">
              <FaWhatsapp className="w-5 h-5" /> احجز عبر واتساب
            </a>
            <a href={contactHelpers.getPhoneUrl()}
              className="inline-flex h-12 items-center gap-2 px-6 rounded-full border border-white/25 text-white hover:border-white/60">
              <Phone className="w-4 h-4" /> <span dir="ltr">{BUSINESS_CONFIG.PHONE_DISPLAY}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ArSectionHeading({ kicker, title, text }: { kicker?: string; title: string; text?: string }) {
  return (
    <div className="max-w-2xl mb-10">
      {kicker && <p className="text-luxury-gold font-semibold mb-2">{kicker}</p>}
      <h2 className="text-white text-3xl md:text-4xl mb-3">{title}</h2>
      {text && <p className="text-white/65 text-lg leading-8">{text}</p>}
    </div>
  );
}

export function ArIntro({ heading, paragraphs }: { heading: string; paragraphs: string[] }) {
  return (
    <section className="container mx-auto px-4 lg:px-8 py-16 md:py-20">
      <div className="grid lg:grid-cols-[1fr_1.4fr] gap-8 lg:gap-16 items-start">
        <h2 className="text-white text-3xl md:text-4xl">{heading}</h2>
        <div className="grid gap-5 text-white/75 text-lg leading-9">
          {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </div>
    </section>
  );
}

export function ArFeatures({ items }: { items: ArFeature[] }) {
  return (
    <section className="bg-white/[0.02] border-y border-white/10">
      <div className="container mx-auto px-4 lg:px-8 py-16 md:py-20">
        <ArSectionHeading kicker="لماذا سعودي تاكسي؟" title="راحة وأمان في كل رحلة" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((f, i) => {
            const Icon = FEATURE_ICONS[i % FEATURE_ICONS.length];
            return (
              <div key={f.title} className="rounded-xl border border-white/10 bg-luxury-black p-6">
                <Icon className="w-8 h-8 text-luxury-gold mb-4" />
                <h3 className="text-white text-xl mb-2">{f.title}</h3>
                <p className="text-white/65 leading-8">{f.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ArRoutes({ routes, title = "أشهر الرحلات" }: { routes: ArRoute[]; title?: string }) {
  return (
    <section className="container mx-auto px-4 lg:px-8 py-16 md:py-20">
      <ArSectionHeading kicker="الرحلات والمدة" title={title} text="الأسعار حسب نوع السيارة وعدد الركاب. تواصل معنا للحصول على عرض سعر ثابت." />
      <div className="overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full text-right min-w-[560px]">
          <thead className="bg-white/[0.04] text-white/60 text-sm">
            <tr>
              <th scope="col" className="px-5 py-4 font-semibold">من</th>
              <th scope="col" className="px-5 py-4 font-semibold">إلى</th>
              <th scope="col" className="px-5 py-4 font-semibold">المدة التقريبية</th>
              <th scope="col" className="px-5 py-4 font-semibold">السعر</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {routes.map((r) => (
              <tr key={r.from + r.to} className="hover:bg-white/[0.02]">
                <td className="px-5 py-4 text-white">{r.from}</td>
                <td className="px-5 py-4 text-white">{r.to}</td>
                <td className="px-5 py-4 text-white/70">{r.time}</td>
                <td className="px-5 py-4">
                  <a href={contactHelpers.getWhatsAppUrl(`السلام عليكم، أريد عرض سعر لرحلة من ${r.from} إلى ${r.to}`)}
                    target="_blank" rel="noopener noreferrer" className="text-luxury-gold hover:underline whitespace-nowrap">
                    اطلب عرض سعر
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function ArFleetStrip() {
  return (
    <section className="bg-white/[0.02] border-y border-white/10">
      <div className="container mx-auto px-4 lg:px-8 py-16 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <ArSectionHeading kicker="أسطولنا" title="سيارة مناسبة لكل رحلة" />
          <Link href="/ar/fleet/" className="inline-flex items-center gap-1 text-luxury-gold hover:underline mb-10">
            عرض كل السيارات <ChevronLeft className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {AR_FLEET.map((v) => (
            <div key={v.name} className="rounded-xl border border-white/10 bg-luxury-black p-4 md:p-5">
              <div className="relative aspect-[16/9] mb-4">
                <Image src={v.image} alt={v.name} fill className="object-contain" sizes="(max-width:1024px) 50vw, 33vw" />
              </div>
              <h3 className="text-white text-lg md:text-xl mb-1">{v.name}</h3>
              <p className="text-white/60 text-sm">{v.seats} · {v.bags}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ArFaqs({ faqs }: { faqs: ArFaq[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "ar",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <section className="container mx-auto px-4 lg:px-8 py-16 md:py-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ArSectionHeading kicker="الأسئلة الشائعة" title="أسئلة يطرحها عملاؤنا" />
      <div className="grid gap-3 max-w-4xl">
        {faqs.map((f) => (
          <details key={f.q} className="group rounded-xl border border-white/10 bg-white/[0.02] open:border-luxury-gold/40">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-white text-lg font-semibold">
              <h3 className="text-lg text-white font-semibold">{f.q}</h3>
              <span className="text-luxury-gold text-2xl leading-none transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="px-5 pb-5 text-white/70 leading-8">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function ArCta() {
  return (
    <section className="container mx-auto px-4 lg:px-8 pb-20">
      <div className="rounded-2xl bg-gradient-to-l from-luxury-gold-dark via-luxury-gold to-luxury-gold-light p-8 md:p-12 text-black flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div>
          <h2 className="text-black text-3xl md:text-4xl mb-2">جاهز لرحلتك؟</h2>
          <p className="text-black/75 text-lg">احجز الآن واحصل على عرض سعر ثابت خلال دقائق.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/ar/booking/" className="inline-flex h-12 items-center px-7 rounded-full bg-black text-white font-bold hover:bg-black/85">احجز الآن</Link>
          <a href={contactHelpers.getWhatsAppUrl(WA_MSG)} target="_blank" rel="noopener noreferrer"
            className="inline-flex h-12 items-center gap-2 px-6 rounded-full bg-white text-black font-semibold hover:bg-white/90">
            <FaWhatsapp className="w-5 h-5 text-[#25D366]" /> واتساب
          </a>
        </div>
      </div>
    </section>
  );
}

/** BreadcrumbList schema for an Arabic page. */
export function ArBreadcrumbSchema({ items }: { items: { name: string; path: string }[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${AR_BASE}${it.path}` })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}
