import Link from "next/link";
import type { Metadata } from "next";
import { MapPin, Plane, Landmark, PlaneLanding, MessageCircle, Car, Info } from "lucide-react";
import { ServiceHero } from "@/components/services/ServiceHero";
import { FleetGrid } from "@/components/services/FleetGrid";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PopularRoutesTable } from "@/components/services/PopularRoutesTable";
import { FAQSection } from "@/components/home/FAQSection";
import { CTASection } from "@/components/home/CTASection";
import { getAirport } from "@/lib/airports";
import { BUSINESS_CONFIG } from "@/lib/constants";
import { enAlternates } from "@/lib/ar/content";

const BASE = "https://sauditaxi.cab";

export function airportMetadata(citySlug: string): Metadata {
    const a = getAirport(citySlug);
    const path = `/${a.citySlug}/airport-taxi/`;
    return {
        title: { absolute: a.title },
        description: a.description,
        alternates: enAlternates(`/${a.citySlug}/airport-taxi`),
        openGraph: { title: a.title, description: a.description, url: `${BASE}${path}`, siteName: "Saudi Taxi", type: "website", images: [{ url: "/og-image.png", width: 1200, height: 630 }] },
    };
}

const STEPS = [
    { Icon: MessageCircle, title: "Send your flight number", text: "Book online or on WhatsApp with your flight number, destination and number of passengers." },
    { Icon: PlaneLanding, title: "We track your flight", text: "Your pickup time follows the real landing time, so a delay costs you nothing." },
    { Icon: Car, title: "Meet your driver", text: "Your driver waits in arrivals with your name and helps with the luggage." },
];

export function AirportPage({ citySlug }: { citySlug: string }) {
    const a = getAirport(citySlug);
    const routes = a.routes.map((r) => ({
        from: `${a.city} Airport (${a.code})`,
        fromIcon: <Plane size={16} />,
        to: r.to,
        toIcon: r.kind === "place" ? <Landmark size={16} /> : <MapPin size={16} />,
        price: "Ask for Price",
        time: r.time,
        features: [],
    }));

    const schema = {
        "@context": "https://schema.org",
        "@type": "TaxiService",
        "@id": `${BASE}/${a.citySlug}/airport-taxi/#service`,
        name: `Saudi Taxi – ${a.city} Airport Taxi`,
        description: a.description,
        url: `${BASE}/${a.citySlug}/airport-taxi/`,
        provider: { "@type": "Organization", "@id": `${BASE}/#organization`, name: "Saudi Taxi" },
        telephone: `+${BUSINESS_CONFIG.PHONE}`,
        areaServed: [
            { "@type": "Airport", name: a.name, iataCode: a.code, geo: { "@type": "GeoCoordinates", latitude: a.geo.lat, longitude: a.geo.lng } },
            { "@type": "City", name: a.city },
        ],
    };

    return (
        <div className="bg-luxury-black min-h-screen text-white">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

            <ServiceHero
                title={`${a.city} Airport Taxi`}
                subtitle={a.tagline}
                description={`Private transfers from ${a.name} (${a.code}) with meet and greet, flight tracking and a fixed price agreed before you fly. Available 24/7.`}
                backgroundImage={a.heroImage}
            />

            <div className="bg-zinc-900 border-b border-white/5">
                <Breadcrumbs />
            </div>

            {/* Intro */}
            <section className="py-20 md:py-24 bg-white text-black">
                <div className="container mx-auto px-4 max-w-4xl text-center">
                    <span className="text-luxury-gold-dark uppercase tracking-[0.2em] font-bold text-xs mb-4 block">{a.code} Airport Transfers</span>
                    <h2 className="text-[30px] md:text-[36px] font-serif font-normal mb-8 text-black leading-tight">
                        Pre-Booked <strong>{a.city} Airport Taxi</strong> with Meet and Greet
                    </h2>
                    <div className="text-[rgb(31,33,43)] text-[16px] leading-[26px] space-y-6 text-left md:text-center">
                        {a.intro.map((p, i) => <p key={i}>{p}</p>)}
                    </div>
                </div>
            </section>

            {/* How it works */}
            <section className="bg-zinc-50 border-y border-zinc-100 py-16 md:py-20 text-black">
                <div className="container mx-auto px-4 max-w-5xl">
                    <h2 className="text-[28px] md:text-[32px] font-serif font-normal text-black text-center mb-10 leading-tight">How Your {a.code} Pickup Works</h2>
                    <ol className="grid md:grid-cols-3 gap-5">
                        {STEPS.map(({ Icon, title, text }, i) => (
                            <li key={title} className="rounded-xl bg-white border border-zinc-200 p-6">
                                <div className="flex items-center gap-3 mb-3">
                                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-luxury-black text-luxury-gold">
                                        <Icon size={18} aria-hidden="true" />
                                    </span>
                                    <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Step {i + 1}</span>
                                </div>
                                <h3 className="text-black text-lg font-sans font-bold leading-snug mb-1">{title}</h3>
                                <p className="text-zinc-600 text-sm leading-6">{text}</p>
                            </li>
                        ))}
                    </ol>
                    <div className="mt-8 rounded-xl border border-luxury-gold/40 bg-white p-6 flex gap-4">
                        <Info className="text-luxury-gold-dark shrink-0 mt-1" size={20} aria-hidden="true" />
                        <div>
                            <h3 className="text-black text-lg font-sans font-bold leading-snug mb-1">Where to meet your driver</h3>
                            <p className="text-zinc-700 leading-7">{a.meeting}</p>
                        </div>
                    </div>
                </div>
            </section>

            <PopularRoutesTable title={`Taxi from ${a.city} Airport (${a.code})`} routes={routes} />

            {/* Tips */}
            <section className="py-20 md:py-24 bg-zinc-900 border-y border-white/5">
                <div className="container mx-auto px-4 max-w-5xl">
                    <h2 className="text-[30px] md:text-[36px] font-serif font-normal text-white mb-10 leading-tight text-center">{a.code} Arrival Tips</h2>
                    <div className="grid md:grid-cols-3 gap-4">
                        {a.tips.map((t) => (
                            <div key={t.title} className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
                                <h3 className="text-white text-xl font-sans font-bold leading-snug mb-2">{t.title}</h3>
                                <p className="text-white/70 leading-7">{t.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Fleet */}
            <section className="bg-white py-20 md:py-24 text-black">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-[30px] md:text-[36px] font-serif font-normal text-black mb-4 leading-tight">Vehicles for {a.code} Airport Transfers</h2>
                        <p className="text-[rgb(31,33,43)]">From a 4-seater Toyota Camry to a 17-seater Toyota Coaster, with room for all your luggage.</p>
                    </div>
                    <FleetGrid />
                </div>
            </section>

            <FAQSection title={`${a.city} Airport Taxi FAQ`} items={a.faqs} className="bg-zinc-50" darkContent={true} />

            {/* Related */}
            <section className="bg-luxury-black py-16 border-t border-white/5">
                <div className="container mx-auto px-4 max-w-5xl text-center">
                    <h2 className="text-[28px] md:text-[32px] font-serif font-normal text-white mb-6 leading-tight">More from {a.city}</h2>
                    <div className="flex flex-wrap justify-center gap-3">
                        {a.related.map((r) => (
                            <Link key={r.href} href={r.href} className="px-5 py-3 rounded-full border border-white/15 text-white hover:border-luxury-gold hover:text-luxury-gold">
                                {r.name}
                            </Link>
                        ))}
                        <Link href="/services/airport-transfers/" className="px-5 py-3 rounded-full border border-white/15 text-white hover:border-luxury-gold hover:text-luxury-gold">All Airport Transfers</Link>
                    </div>
                </div>
            </section>

            <CTASection
                title={<strong>Landing at <span className="text-luxury-black">{a.code}?</span></strong>}
                description={`Book your ${a.city} airport taxi now. Send your flight number and get a fixed quote in minutes.`}
                buttonText="Book via WhatsApp"
                showFeatures={true}
            />
        </div>
    );
}
