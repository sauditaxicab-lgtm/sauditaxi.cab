"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { Logo } from "@/components/ui/Logo";
import { AR_NAV } from "@/lib/ar/content";
import { BUSINESS_CONFIG, contactHelpers } from "@/lib/constants";

/** English twin of the current /ar page (the /ar pages mirror English slugs). */
function englishHref(pathname: string | null) {
  const rest = (pathname || "/ar/").replace(/^\/ar/, "");
  return rest === "" ? "/" : rest;
}

export function ArNavbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isActive = (href: string) => {
    const p = (pathname || "").replace(/\/?$/, "/");
    return href === "/ar/" ? p === "/ar/" : p.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 bg-luxury-black/95 backdrop-blur border-b border-white/10">
      <div className="container mx-auto px-4 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link href="/ar/" aria-label="سعودي تاكسي – الرئيسية" className="shrink-0" dir="ltr">
          <Logo className="w-[180px] md:w-[220px]" />
        </Link>

        <nav className="hidden xl:flex items-center gap-1" aria-label="القائمة الرئيسية">
          {AR_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3 py-2 rounded-md text-[15px] transition-colors ${
                isActive(item.href) ? "text-luxury-gold" : "text-white/80 hover:text-white"
              }`}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={englishHref(pathname)}
            hrefLang="en"
            lang="en"
            className="hidden sm:inline-flex h-10 items-center px-3 rounded-md border border-white/15 text-white/80 hover:text-white hover:border-white/40 text-sm"
          >
            English
          </Link>
          <a
            href={contactHelpers.getWhatsAppUrl("السلام عليكم، أريد حجز تاكسي")}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex h-10 items-center gap-2 px-4 rounded-full bg-[#25D366] text-white text-sm font-semibold hover:bg-[#1ebe5a]"
          >
            <FaWhatsapp className="w-4 h-4" /> واتساب
          </a>
          <Link
            href="/ar/booking/"
            className="inline-flex h-10 items-center px-4 rounded-full bg-luxury-gold text-black text-sm font-bold hover:brightness-110"
          >
            احجز الآن
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="xl:hidden inline-flex h-10 w-10 items-center justify-center rounded-md text-white hover:bg-white/10"
            aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={open}
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="xl:hidden border-t border-white/10 bg-luxury-black">
          <nav className="container mx-auto px-4 py-4 grid gap-1" aria-label="قائمة الجوال">
            {AR_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`px-3 py-3 rounded-md text-base ${
                  isActive(item.href) ? "bg-white/5 text-luxury-gold" : "text-white/85 hover:bg-white/5"
                }`}
              >
                {item.name}
              </Link>
            ))}
            <div className="grid grid-cols-2 gap-2 pt-3">
              <a
                href={contactHelpers.getPhoneUrl()}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-white/15 text-white"
              >
                <Phone className="w-4 h-4" /> <span dir="ltr">{BUSINESS_CONFIG.PHONE_DISPLAY}</span>
              </a>
              <Link
                href={englishHref(pathname)}
                hrefLang="en"
                lang="en"
                onClick={() => setOpen(false)}
                className="inline-flex h-11 items-center justify-center rounded-md border border-white/15 text-white"
              >
                English
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
