import Link from "next/link";
import { ArrowRight, Globe2 } from "lucide-react";

const popular = [
    { label: "Riyadh → Dubai", href: "/riyadh-to-dubai-taxi" },
    { label: "Riyadh → Doha", href: "/riyadh-to-doha-taxi" },
    { label: "Riyadh → Bahrain", href: "/riyadh-to-manama-taxi" },
    { label: "Riyadh → Kuwait", href: "/riyadh-to-kuwait-city-taxi" },
    { label: "Riyadh → Abu Dhabi", href: "/riyadh-to-abu-dhabi-taxi" },
    { label: "Riyadh → Muscat", href: "/riyadh-to-muscat-taxi" },
];

export function GccRoutesBanner() {
    return (
        <section className="bg-luxury-black py-14 md:py-20 border-y border-white/5" aria-labelledby="gcc-title">
            <div className="container mx-auto px-4 md:px-6">
                <div className="grid lg:grid-cols-[1.1fr_1fr] gap-10 items-center">
                    <div>
                        <span className="inline-flex items-center gap-2 text-luxury-gold uppercase tracking-[0.3em] text-[11px] font-bold">
                            <Globe2 className="w-4 h-4" aria-hidden="true" /> Cross-border taxi
                        </span>
                        <h2 id="gcc-title" className="text-white text-3xl md:text-4xl leading-tight text-left mt-3 mb-4">
                            Riyadh to the UAE, Qatar, Bahrain, Kuwait &amp; Oman
                        </h2>
                        <p className="text-white/70 max-w-xl">
                            Private door-to-door rides from Riyadh to every major GCC city and airport, and back. Your driver handles the border paperwork with you.
                        </p>
                        <Link href="/riyadh" className="mt-7 inline-flex items-center gap-2 h-12 px-7 rounded-full bg-luxury-gold text-black font-semibold hover:bg-luxury-gold-light transition-colors">
                            See all GCC routes <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                    </div>
                    <ul className="grid grid-cols-2 gap-3">
                        {popular.map((r) => (
                            <li key={r.href}>
                                <Link href={r.href} className="group flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-sm font-medium text-white hover:border-luxury-gold/60 hover:bg-white/[0.06] transition-colors">
                                    <span className="truncate">{r.label}</span>
                                    <ArrowRight className="w-4 h-4 shrink-0 text-luxury-gold opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition" aria-hidden="true" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}
