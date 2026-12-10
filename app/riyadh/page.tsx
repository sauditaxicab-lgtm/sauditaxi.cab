import { ServiceHero } from "@/components/services/ServiceHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CTASection } from "@/components/home/CTASection";
import { FleetGrid } from "@/components/services/FleetGrid";
import { FAQSection } from "@/components/home/FAQSection";
import { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { Plane, MapPin, ShieldCheck, Clock, Car } from "lucide-react";
import { GCC_COUNTRIES, GCC_PLACES, COUNTRY_ORDER, placeLabel, routeHref } from "@/lib/gcc-routes";

export const metadata: Metadata = {
    title: { absolute: "Riyadh Taxi to Dubai, Doha, Bahrain and Kuwait – GCC Transfers | Saudi Taxi" },
    description:
        "Private cross-border taxi from Riyadh to every GCC city and airport: Dubai, Abu Dhabi, Doha, Manama, Kuwait City and Muscat, and back to Riyadh. Fixed fares, 24/7.",
    alternates: { canonical: "/riyadh" },
};

const hubFAQs = [
    {
        question: "Do you offer taxis from Riyadh to other GCC countries?",
        answer: "Yes. We run private door-to-door taxis from Riyadh to the UAE, Qatar, Bahrain, Kuwait and Oman, and from every one of those cities and airports back to Riyadh.",
    },
    {
        question: "Which GCC destination is closest to Riyadh by road?",
        answer: "Bahrain is the closest, about 5 to 6 hours via the King Fahd Causeway. Doha takes about 6 to 7 hours, Kuwait City 7 to 8 hours and Dubai 10 to 11 hours, plus border time.",
    },
    {
        question: "Who handles the vehicle permits at the border?",
        answer: "We do. Our vehicles carry the required cross-border permits and GCC insurance. Passengers only need their own passports, visas and, for Saudi residents, a valid exit and re-entry visa.",
    },
    {
        question: "Can I book a one-way GCC transfer?",
        answer: "Yes, one-way and return bookings are both available. The fare is fixed per vehicle and quoted before you travel.",
    },
];

export default function RiyadhPage() {
    return (
        <main className="bg-luxury-black min-h-screen text-white">
            <ServiceHero
                title="Riyadh Taxi – GCC Cross-Border Transfers"
                subtitle="Riyadh ⇄ UAE · Qatar · Bahrain · Kuwait · Oman"
                description="Private cars from Riyadh to every major GCC city and airport, and back again, with border formalities handled for you."
                backgroundImage="/services/intercity_jeddah_madinah.png"
            />

            <div className="bg-zinc-900 border-b border-white/5">
                <Breadcrumbs />
            </div>

            <section className="py-24 bg-white text-black">
                <div className="container mx-auto px-4 max-w-5xl text-center">
                    <span className="text-luxury-gold uppercase tracking-[0.2em] font-bold text-xs mb-4 block">From the Capital to the Gulf</span>
                    <h2 className="text-3xl md:text-5xl font-serif mb-6">
                        Private Taxi from <span className="text-luxury-gold">Riyadh to the GCC</span>
                    </h2>
                    <p className="text-zinc-600 text-lg leading-relaxed max-w-3xl mx-auto mb-12">
                        Skip connecting flights and airport queues. <Link href="/" className="text-luxury-gold font-bold hover:underline">Saudi Taxi</Link> drives
                        you from your door in Riyadh, or from King Khalid International Airport, straight to your hotel, home or flight in the
                        UAE, Qatar, Bahrain, Kuwait or Oman. Every route also runs in reverse, back to Riyadh.
                    </p>
                    <div className="grid md:grid-cols-3 gap-6 text-left">
                        {[
                            { icon: <ShieldCheck className="text-luxury-gold" />, title: "Border Paperwork Handled", text: "Vehicle permits and GCC insurance are arranged before you leave." },
                            { icon: <Clock className="text-luxury-gold" />, title: "24/7 Departures", text: "Leave at any hour. We plan around border peak times." },
                            { icon: <Car className="text-luxury-gold" />, title: "Fixed Fare per Vehicle", text: "One price for the whole car, quoted before you book." },
                        ].map((f) => (
                            <div key={f.title} className="bg-zinc-50 p-8 rounded-2xl border border-zinc-100">
                                <div className="w-12 h-12 rounded-full bg-black flex items-center justify-center mb-6">{f.icon}</div>
                                <h3 className="text-xl font-bold mb-3">{f.title}</h3>
                                <p className="text-zinc-500 text-sm">{f.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {COUNTRY_ORDER.map((key, idx) => {
                const country = GCC_COUNTRIES[key];
                const places = GCC_PLACES.filter((p) => p.country === key);
                return (
                    <section key={key} id={key} className={`py-20 text-black ${idx % 2 === 0 ? "bg-zinc-50" : "bg-white"} border-t border-zinc-200`}>
                        <div className="container mx-auto px-4 max-w-6xl">
                            <h2 className="text-3xl font-serif mb-2">Riyadh to {country.name} Taxi</h2>
                            <p className="text-zinc-500 mb-8">Border crossing: {country.borderCrossing}</p>
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {places.map((p) => (
                                    <div key={p.slug} className="bg-white rounded-2xl border border-zinc-200 p-6 hover:border-luxury-gold transition-colors">
                                        <div className="flex items-center gap-2 mb-2">
                                            {p.type === "airport" ? <Plane size={16} className="text-luxury-gold" /> : <MapPin size={16} className="text-luxury-gold" />}
                                            <h3 className="font-bold text-lg">{placeLabel(p)}</h3>
                                        </div>
                                        <p className="text-zinc-400 text-sm mb-4">≈ {p.distanceKm} km · {p.duration}</p>
                                        <div className="flex flex-col gap-2 text-sm">
                                            <Link href={routeHref(p, "from-riyadh")} className="text-luxury-gold font-bold hover:underline">
                                                Riyadh to {p.name} Taxi →
                                            </Link>
                                            <Link href={routeHref(p, "to-riyadh")} className="text-zinc-700 font-medium hover:text-luxury-gold">
                                                {p.name} to Riyadh Taxi →
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                );
            })}

            <section className="bg-zinc-50 py-24 border-t border-zinc-200">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-serif text-black mb-4">Our Fleet for GCC Journeys</h2>
                        <p className="text-zinc-500">Comfortable sedans, 7-seater family vehicles and coasters for groups.</p>
                    </div>
                    <FleetGrid />
                </div>
            </section>

            <FAQSection items={hubFAQs} title="Riyadh to GCC Taxi FAQ" className="bg-white" darkContent={true} />

            <CTASection
                title={<strong>Plan your <span className="text-luxury-black">GCC road trip</span> from Riyadh</strong>}
                description="Tell us your pickup, destination and date on WhatsApp for a fixed-price quote."
                buttonText="Get Private Taxi Quote"
                showFeatures={true}
            />

            <Script
                id="riyadh-gcc-schema"
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "ItemList",
                        name: "Riyadh to GCC Taxi Routes",
                        itemListElement: GCC_PLACES.map((p, i) => ({
                            "@type": "ListItem",
                            position: i + 1,
                            name: `Riyadh to ${p.name} Taxi`,
                            url: `https://sauditaxi.cab${routeHref(p, "from-riyadh")}/`,
                        })),
                    }),
                }}
            />
        </main>
    );
}
