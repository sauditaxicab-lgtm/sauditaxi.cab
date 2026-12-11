import Link from "next/link";
import { Phone, Mail, MapPin } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { Logo } from "@/components/ui/Logo";
import { AR_NAV } from "@/lib/ar/content";
import { BUSINESS_CONFIG, contactHelpers } from "@/lib/constants";

const ROUTE_LINKS = [
  { name: "تاكسي من جدة إلى مكة", href: "/ar/jeddah-to-makkah-taxi/" },
  { name: "تاكسي من مكة إلى المدينة", href: "/ar/makkah-to-madinah-taxi/" },
  { name: "تاكسي مكة المكرمة", href: "/ar/makkah/" },
  { name: "تاكسي المدينة المنورة", href: "/ar/madinah/" },
  { name: "تاكسي جدة", href: "/ar/jeddah/" },
  { name: "تاكسي الطائف", href: "/ar/taif/" },
  { name: "تاكسي الرياض", href: "/ar/riyadh-taxi/" },
  { name: "تاكسي الدمام", href: "/ar/dammam/" },
  { name: "تاكسي العلا", href: "/ar/alula/" },
];

export function ArFooter() {
  return (
    <footer className="bg-[#07070B] border-t border-white/10 text-white/70">
      <div className="container mx-auto px-4 lg:px-8 py-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div dir="ltr" className="flex justify-end lg:justify-start mb-4">
            <Logo className="w-[200px]" />
          </div>
          <p className="leading-8 text-[15px]">
            سعودي تاكسي شركة نقل في المملكة العربية السعودية تخدم المعتمرين والزوار بين جدة ومكة والمدينة والطائف على مدار الساعة.
          </p>
        </div>

        <div>
          <h2 className="text-lg text-white mb-4 font-sans font-bold">روابط سريعة</h2>
          <ul className="grid gap-2 text-[15px]">
            {AR_NAV.map((l) => (
              <li key={l.href}><Link href={l.href} className="hover:text-luxury-gold">{l.name}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-lg text-white mb-4 font-sans font-bold">أشهر الرحلات</h2>
          <ul className="grid gap-2 text-[15px]">
            {ROUTE_LINKS.map((l) => (
              <li key={l.href}><Link href={l.href} className="hover:text-luxury-gold">{l.name}</Link></li>
            ))}
            <li><Link href="/ar/booking/" className="text-luxury-gold hover:underline">احجز رحلتك الآن</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-lg text-white mb-4 font-sans font-bold">تواصل معنا</h2>
          <ul className="grid gap-3 text-[15px]">
            <li>
              <a href={contactHelpers.getPhoneUrl()} className="inline-flex items-center gap-2 hover:text-luxury-gold">
                <Phone className="w-4 h-4 text-luxury-gold" /> <span dir="ltr">{BUSINESS_CONFIG.PHONE_DISPLAY}</span>
              </a>
            </li>
            <li>
              <a href={contactHelpers.getWhatsAppUrl("السلام عليكم، أريد حجز تاكسي")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-luxury-gold">
                <FaWhatsapp className="w-4 h-4 text-luxury-gold" /> واتساب
              </a>
            </li>
            <li>
              <a href={contactHelpers.getEmailUrl("استفسار عن خدمة التاكسي")} className="inline-flex items-center gap-2 hover:text-luxury-gold">
                <Mail className="w-4 h-4 text-luxury-gold" /> <span dir="ltr">{BUSINESS_CONFIG.EMAIL}</span>
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-luxury-gold mt-1.5 shrink-0" /> <span>مكة المكرمة، المملكة العربية السعودية</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-white/50">
          <p>© {new Date().getFullYear()} سعودي تاكسي. جميع الحقوق محفوظة.</p>
          <div className="flex gap-4">
            <Link href="/privacy-policy/" className="hover:text-white">سياسة الخصوصية</Link>
            <Link href="/terms-and-conditions/" className="hover:text-white">الشروط والأحكام</Link>
            <Link href="/" hrefLang="en" lang="en" className="hover:text-white">English</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
