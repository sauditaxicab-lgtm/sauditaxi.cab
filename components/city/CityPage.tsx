import Link from "next/link";
import type { Metadata } from "next";
import { MapPin, Plane, Landmark, Shield, Clock, Award } from "lucide-react";
import { ServiceHero } from "@/components/services/ServiceHero";
import { FleetGrid } from "@/components/services/FleetGrid";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PopularRoutesTable } from "@/components/services/PopularRoutesTable";
import { FAQSection } from "@/components/home/FAQSection";
import { CTASection } from "@/components/home/CTASection";
import { getCity, type SaudiCity } from "@/lib/cities";
import { BUSINESS_CONFIG } from "@/lib/constants";
import { AIRPORTS } from "@/lib/airports";
import { enAlternates } from "@/lib/ar/content";

const BASE = "https://sauditaxi.cab";

export function cityMetadata(slug: string): Metadata {
    const c = getCity(slug);
    const path = `/${c.slug}/`;
    return {
        title: c.title,
        description: c.description,
        alternates: enAlternates(`/${c.slug}`),
        openGraph: { title: c.title, description: c.description, url: `${BASE}${path}`, siteName: "Saudi Taxi", type: "website", images: [{ url: "/og-image.png", width: 1200, height: 630 }] },
    };
}

const icon = (kind: SaudiCity["routes"][number]["kind"]) =>
    kind === "airport" ? <Plane size={16} /> : kind === "place" ? <Landmark size={16} /> : <MapPin size={16} />;

export function CityPage({ slug }: { slug: string }) {
    const c = getCity(slug);
    const ap = AIRPORTS.find((a) => a.cityPage === `/${c.slug}/`);
    const airportPage = ap ? `/${ap.citySlug}/airport-taxi/` : null;
    const routes = c.routes.map((r) => ({
        from: r.from,
        fromIcon: icon(r.kind === "airport" ? "airport" : "city"),
        to: r.to,
        toIcon: icon(r.kind === "airport" ? "city" : r.kind),
        price: "Ask for Price",
        time: r.time,
        features: [],
    }));

    const schema = {
        "@context": "https://schema.org",
        "@type": "TaxiService",
        "@id": `${BASE}/${c.slug}/#localbusiness`,
        name: `Saudi Taxi – ${c.name}`,
        description: c.description,
        url: `${BASE}/${c.slug}/`,
        provider: { "@type": "Organization", "@id": `${BASE}/#organization`, name: "Saudi Taxi" },
        telephone: `+${BUSINESS_CONFIG.PHONE}`,
        areaServed: [
            { "@type": "City", name: c.name, ...(c.wikidata ? { sameAs: `https://www.wikidata.org/wiki/${c.wikidata}` } : {}) },
            ...c.areas.map((a) => ({ "@type": "Place", name: a })),
            { "@type": "Airport", name: c.airport.name, iataCode: c.airport.code },
        ],
        geo: { "@type": "GeoCoordinates", latitude: c.geo.lat, longitude: c.geo.lng },
    };

    return (
        <div className="bg-luxury-black min-h-screen text-white">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

            <ServiceHero
                title={`${c.name} Taxi Service`}
                subtitle={c.tagline}
                description={`Private taxi transfers in ${c.name}: ${c.airport.name} (${c.airport.code}) pickups, city rides and intercity trips across Saudi Arabia. Fixed fares, professional drivers, 24/7.`}
                backgroundImage={c.heroImage}
            />

            <div className="bg-zinc-900 border-b border-white/5">
                <Breadcrumbs />
            </div>

            {/* Intro */}
            <section className="py-20 md:py-24 bg-white">
                <div className="container mx-auto px-4 max-w-4xl text-center">
                    <span className="text-luxury-gold-dark uppercase tracking-[0.2em] font-bold text-xs mb-4 block">{c.region}</span>
                    <h2 className="text-[30px] md:text-[36px] font-serif font-normal mb-8 text-black leading-tight">
                        Reliable <strong>{c.name} Taxi</strong> for Airport and Intercity Travel
                    </h2>
                    <div className="text-[rgb(31,33,43)] text-[16px] leading-[26px] space-y-6 text-left md:text-center">
                        {c.intro.map((p, i) => <p key={i}>{p}</p>)}
                    </div>
                </div>
            </section>

            {/* Quick facts */}
            <section className="bg-zinc-50 border-y border-zinc-100 py-12">
                <div className="container mx-auto px-4 grid sm:grid-cols-3 gap-4 max-w-5xl">
                    <div className="rounded-xl bg-white border border-zinc-200 p-6">
                        <Plane className="text-luxury-gold-dark mb-3" size={24} />
                        <h3 className="text-black text-lg font-sans font-bold mb-1">{c.airport.code} Airport Pickup</h3>
                        <p className="text-zinc-600 text-sm leading-6">{c.airport.name}, about {c.airport.drive} to the city. Flight tracking included.</p>
                        {airportPage && (
                            <Link href={airportPage} className="inline-block mt-3 text-sm font-semibold text-luxury-gold-dark hover:text-black underline underline-offset-4">
                                {c.name} airport taxi details
                            </Link>
                        )}
                    </div>
                    <div className="rounded-xl bg-white border border-zinc-200 p-6">
                        <Clock className="text-luxury-gold-dark mb-3" size={24} />
                        <h3 className="text-black text-lg font-sans font-bold mb-1">Available 24/7</h3>
                        <p className="text-zinc-600 text-sm leading-6">Early flights, late arrivals and weekend trips, every day of the year.</p>
                    </div>
                    <div className="rounded-xl bg-white border border-zinc-200 p-6">
                        <Shield className="text-luxury-gold-dark mb-3" size={24} />
                        <h3 className="text-black text-lg font-sans font-bold mb-1">Fixed Price</h3>
                        <p className="text-zinc-600 text-sm leading-6">You get a fixed quote before the trip. No meter, no hidden charges.</p>
                    </div>
                </div>
            </section>

            <PopularRoutesTable title={`${c.name} Taxi Routes and Travel Times`} routes={routes} />

            {/* Places */}
            <section className="py-20 md:py-24 bg-zinc-900 border-y border-white/5">
                <div className="container mx-auto px-4 max-w-5xl">
                    <div className="text-center mb-12">
                        <h2 className="text-[30px] md:text-[36px] font-serif font-normal text-white mb-4 leading-tight">Places to Visit in {c.name}</h2>
                        <p className="text-white/70">Your driver can take you to these places and wait while you explore.</p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                        {c.places.map((p) => (
                            <div key={p.name} className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
                                <h3 className="text-white text-xl font-sans font-bold mb-2">{p.name}</h3>
                                <p className="text-white/65 leading-7">{p.note}</p>
                            </div>
                        ))}
                    </div>
                    <div className="mt-12">
                        <h3 className="text-white text-lg font-sans font-bold mb-4 text-center">Areas we cover in and around {c.name}</h3>
                        <ul className="flex flex-wrap justify-center gap-2">
                            {c.areas.map((a) => (
                                <li key={a} className="px-4 py-2 rounded-full border border-white/10 text-white/75 text-sm">{a}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {/* Fleet */}
            <section className="bg-white py-20 md:py-24">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-[30px] md:text-[36px] font-serif font-normal text-black mb-4 leading-tight">Our Fleet in {c.name}</h2>
                        <p className="text-[rgb(31,33,43)]">From a 4-seater Toyota Camry to a 17-seater Toyota Coaster for groups.</p>
                    </div>
                    <FleetGrid />
                </div>
            </section>

            <FAQSection
                title={`${c.name} Taxi FAQ`}
                items={c.faqs}
                className="bg-zinc-50"
                darkContent={true}
            />

            {/* Nearby cities */}
            <section className="bg-luxury-black py-16 border-t border-white/5">
                <div className="container mx-auto px-4 max-w-5xl text-center">
                    <Award className="text-luxury-gold size-10 mx-auto mb-4" />
                    <h2 className="text-[28px] md:text-[32px] font-serif font-normal text-white mb-6 leading-tight">Taxi Service Across Saudi Arabia</h2>
                    <div className="flex flex-wrap justify-center gap-3">
                        {c.nearby.map((s) => {
                            const n = getCity(s);
                            return (
                                <Link key={s} href={`/${s}/`} className="px-5 py-3 rounded-full border border-white/15 text-white hover:border-luxury-gold hover:text-luxury-gold">
                                    {n.name} Taxi
                                </Link>
                            );
                        })}
                        {c.slug !== "riyadh-taxi" && <Link href="/riyadh-taxi/" className="px-5 py-3 rounded-full border border-white/15 text-white hover:border-luxury-gold hover:text-luxury-gold">Riyadh Taxi</Link>}
                        <Link href="/riyadh/" className="px-5 py-3 rounded-full border border-white/15 text-white hover:border-luxury-gold hover:text-luxury-gold">Riyadh to GCC</Link>
                        <Link href="/makkah/" className="px-5 py-3 rounded-full border border-white/15 text-white hover:border-luxury-gold hover:text-luxury-gold">Makkah Taxi</Link>
                        <Link href="/madinah/" className="px-5 py-3 rounded-full border border-white/15 text-white hover:border-luxury-gold hover:text-luxury-gold">Madinah Taxi</Link>
                    </div>
                </div>
            </section>

            <CTASection
                title={<strong>Travelling to <span className="text-luxury-black">{c.name}?</span></strong>}
                description={`Book your private ${c.name} taxi today. Send your trip details and get a fixed quote in minutes.`}
                buttonText="Book via WhatsApp"
                showFeatures={true}
            />
        </div>
    );
}
