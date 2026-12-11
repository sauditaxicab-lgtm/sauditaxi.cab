import type { Metadata } from "next";
import { Phone, Mail, MapPin, Clock } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { AR_SIMPLE, arMeta } from "@/lib/ar/content";
import { BUSINESS_CONFIG, contactHelpers } from "@/lib/constants";
import { ArContactForm } from "@/components/ar/ArContactForm";
import { ArBreadcrumbSchema } from "@/components/ar/ArSections";

export const metadata: Metadata = arMeta(AR_SIMPLE.contact);

export default function Page() {
  const cards = [
    { Icon: FaWhatsapp, t: "واتساب", v: "أسرع طريقة للحجز", href: contactHelpers.getWhatsAppUrl("السلام عليكم، أريد حجز تاكسي"), ext: true },
    { Icon: Phone, t: "الهاتف", v: BUSINESS_CONFIG.PHONE_DISPLAY, href: contactHelpers.getPhoneUrl(), ltr: true },
    { Icon: Mail, t: "البريد الإلكتروني", v: BUSINESS_CONFIG.EMAIL, href: contactHelpers.getEmailUrl("استفسار عن خدمة التاكسي"), ltr: true },
  ];
  return (
    <>
      <ArBreadcrumbSchema items={[{ name: "الرئيسية", path: "/ar/" }, { name: "اتصل بنا", path: "/ar/contact/" }]} />
      <section className="container mx-auto px-4 lg:px-8 py-12 md:py-16">
        <div className="max-w-3xl mb-10">
          <p className="text-luxury-gold font-semibold mb-2">اتصل بنا</p>
          <h1 className="text-white text-[32px] sm:text-5xl leading-[1.35] mb-4">نحن هنا لمساعدتك على مدار الساعة</h1>
          <p className="text-white/70 text-lg leading-9">تواصل معنا للحجز أو للحصول على عرض سعر أو لأي استفسار.</p>
        </div>
        <div className="grid lg:grid-cols-[1fr_1.4fr] gap-8 items-start">
          <div className="grid gap-4">
            {cards.map(({ Icon, t, v, href, ext, ltr }) => (
              <a key={t} href={href} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="rounded-xl border border-white/10 bg-white/[0.02] p-5 flex items-center gap-4 hover:border-luxury-gold/50">
                <Icon className="w-7 h-7 text-luxury-gold shrink-0" />
                <div>
                  <h2 className="text-white text-lg">{t}</h2>
                  <p className="text-white/65" dir={ltr ? "ltr" : undefined}>{v}</p>
                </div>
              </a>
            ))}
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5 flex items-start gap-4">
              <MapPin className="w-7 h-7 text-luxury-gold shrink-0" />
              <div>
                <h2 className="text-white text-lg">العنوان</h2>
                <p className="text-white/65 leading-7">حي الجامعة، شارع المنيرة 3707، مكة المكرمة 24242، المملكة العربية السعودية</p>
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5 flex items-center gap-4">
              <Clock className="w-7 h-7 text-luxury-gold shrink-0" />
              <div>
                <h2 className="text-white text-lg">ساعات العمل</h2>
                <p className="text-white/65">24 ساعة، 7 أيام في الأسبوع</p>
              </div>
            </div>
          </div>
          <ArContactForm />
        </div>
      </section>
    </>
  );
}
