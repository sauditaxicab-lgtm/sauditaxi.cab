import Link from "next/link";
import type { Metadata } from "next";
import { Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { BUSINESS_CONFIG, contactHelpers } from "@/lib/constants";

export const metadata: Metadata = {
    title: { absolute: "Page Not Found | Saudi Taxi" },
    robots: { index: false, follow: true },
};

const POPULAR = [
    { name: "Jeddah to Makkah Taxi", href: "/jeddah-to-makkah-taxi/" },
    { name: "Makkah to Madinah Taxi", href: "/makkah-to-madinah-taxi/" },
    { name: "Makkah Taxi", href: "/makkah/" },
    { name: "Madinah Taxi", href: "/madinah/" },
    { name: "Riyadh Taxi", href: "/riyadh-taxi/" },
    { name: "Our Fleet", href: "/fleet/" },
];

export default function NotFound() {
    return (
        <section className="bg-luxury-black text-white py-24 md:py-32">
            <div className="container mx-auto px-4 max-w-3xl text-center">
                <p className="text-luxury-gold font-bold tracking-[0.2em] uppercase text-xs mb-4">Error 404</p>
                <h1 className="text-white text-4xl md:text-5xl leading-tight mb-5">This page took a wrong turn</h1>
                <p className="text-white/70 text-lg leading-8 mb-10">
                    The page you are looking for has moved or no longer exists. You can still book your ride in seconds.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-3 mb-14">
                    <Link href="/booking/" className="inline-flex h-12 items-center justify-center px-7 rounded-full bg-luxury-gold text-black font-bold hover:brightness-110">
                        Book a Taxi
                    </Link>
                    <a href={contactHelpers.getWhatsAppUrl("Hi, I would like to book a taxi.")} target="_blank" rel="noopener noreferrer"
                        className="inline-flex h-12 items-center justify-center gap-2 px-6 rounded-full bg-[#25D366] text-white font-semibold hover:bg-[#1ebe5a]">
                        <FaWhatsapp className="w-5 h-5" aria-hidden="true" /> WhatsApp
                    </a>
                    <a href={contactHelpers.getPhoneUrl()}
                        className="inline-flex h-12 items-center justify-center gap-2 px-6 rounded-full border border-white/25 text-white hover:border-white/60">
                        <Phone className="w-4 h-4" aria-hidden="true" /> {BUSINESS_CONFIG.PHONE_DISPLAY}
                    </a>
                </div>
                <h2 className="text-white text-xl font-sans font-bold leading-snug mb-4">Popular pages</h2>
                <ul className="flex flex-wrap justify-center gap-3">
                    {POPULAR.map((p) => (
                        <li key={p.href}>
                            <Link href={p.href} className="inline-block px-5 py-2.5 rounded-full border border-white/15 text-white/85 hover:border-luxury-gold hover:text-luxury-gold">
                                {p.name}
                            </Link>
                        </li>
                    ))}
                    <li><Link href="/" className="inline-block px-5 py-2.5 rounded-full border border-white/15 text-white/85 hover:border-luxury-gold hover:text-luxury-gold">Home</Link></li>
                </ul>
            </div>
        </section>
    );
}
