import { ServiceHero } from "@/components/services/ServiceHero";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CTASection } from "@/components/home/CTASection";
import { FleetGrid } from "@/components/services/FleetGrid";
import { PopularRoutesTable } from "@/components/services/PopularRoutesTable";
import { FAQSection } from "@/components/home/FAQSection";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Plane, MapPin, Clock, Route as RouteIcon, ShieldCheck, Car, FileText, Coffee, Users, ArrowRight, Building2 } from "lucide-react";
import {
    GCC_COUNTRIES,
    GCC_PLACES,
    GCC_ROUTES,
    COUNTRY_ORDER,
    getGccRoute,
    placeLabel,
    routeHref,
    type GccRoute,
} from "@/lib/gcc-routes";

export const dynamicParams = false;

export function generateStaticParams() {
    return GCC_ROUTES.map((r) => ({ route: r.slug }));
}

function describe(route: GccRoute) {
    const { place, direction } = route;
    const country = GCC_COUNTRIES[place.country];
    const isAirport = place.type === "airport";
    const fromRiyadh = direction === "from-riyadh";
    const label = placeLabel(place);
    const origin = fromRiyadh ? "Riyadh" : label;
    const destination = fromRiyadh ? label : "Riyadh";
    const routeName = fromRiyadh ? `Riyadh to ${place.name}` : `${place.name} to Riyadh`;
    const countrySuffix = isAirport || place.name === country.name ? "" : `, ${country.name}`;
    return { place, country, isAirport, fromRiyadh, label, origin, destination, routeName, countrySuffix };
}

export async function generateMetadata({ params }: { params: Promise<{ route: string }> }): Promise<Metadata> {
    const { route: slug } = await params;
    const route = getGccRoute(slug);
    if (!route) return {};
    const d = describe(route);
    const long = `${d.routeName} Taxi – Private Cross-Border Car | Saudi Taxi`;
    const title = long.length <= 65 ? long : `${d.routeName} Taxi | Saudi Taxi`;
    const description = d.fromRiyadh
        ? `Book a private taxi from Riyadh to ${d.label}${d.countrySuffix}. Approx. ${d.place.distanceKm} km, ${d.place.duration} via ${d.country.borderCrossing}. Door-to-door, fixed fare, sedans, GMC and vans.`
        : `Book a private taxi from ${d.label}${d.countrySuffix} to Riyadh. Approx. ${d.place.distanceKm} km, ${d.place.duration} via ${d.country.borderCrossing}. Door-to-door, fixed fare, sedans, GMC and vans.`;
    return {
        title: { absolute: title },
        description,
        alternates: { canonical: `/${route.slug}` },
        openGraph: { title, description, url: `/${route.slug}`, type: "website" },
    };
}

export default async function GccRoutePage({ params }: { params: Promise<{ route: string }> }) {
    const { route: slug } = await params;
    const route = getGccRoute(slug);
    if (!route) notFound();

    const d = describe(route);
    const { place, country, isAirport, fromRiyadh } = d;
    const legs = fromRiyadh ? country.legs : [...country.legs].reverse();
    const reverseHref = routeHref(place, fromRiyadh ? "to-riyadh" : "from-riyadh");
    const reverseName = fromRiyadh ? `${place.name} to Riyadh` : `Riyadh to ${place.name}`;

    const sameCountry = GCC_PLACES.filter((p) => p.country === place.country && p.slug !== place.slug);
    const relatedRoutes = sameCountry.slice(0, 6).map((p) => ({
        from: fromRiyadh ? "Riyadh" : placeLabel(p),
        fromIcon: fromRiyadh || p.type !== "airport" ? <MapPin size={16} /> : <Plane size={16} />,
        to: fromRiyadh ? placeLabel(p) : "Riyadh",
        toIcon: fromRiyadh && p.type === "airport" ? <Plane size={16} /> : <Building2 size={16} />,
        price: "Contact for Quote",
        time: p.duration,
        features: ["Door-to-Door", "Fixed Fare"],
        link: routeHref(p, route.direction),
    }));

    const otherCountryRoutes = COUNTRY_ORDER.filter((c) => c !== place.country).map((c) => {
        const capital = GCC_PLACES.find((p) => p.country === c && p.type === "city")!;
        return { place: capital, href: routeHref(capital, route.direction) };
    });

    const pickupText = fromRiyadh
        ? "any address in Riyadh, including King Khalid International Airport (RUH)"
        : isAirport
            ? `the arrivals hall at ${place.fullName} (${place.code})`
            : `any hotel, home or office in ${place.name}`;
    const dropoffText = fromRiyadh
        ? isAirport
            ? `the departures area at ${place.fullName} (${place.code})`
            : `your hotel, home or office in ${place.name}`
        : "any address in Riyadh, including King Khalid International Airport (RUH)";

    const faqs = [
        {
            question: `How long is the drive from ${d.origin} to ${d.destination}?`,
            answer: `The road distance is approximately ${place.distanceKm} km and the drive usually takes ${place.duration}, plus border processing time. Waiting time at the border depends on the day, the time and the season, so we plan your departure to avoid peak hours where possible.`,
        },
        {
            question: `Which border crossing is used between Riyadh and ${place.name}?`,
            answer: `This route uses the ${country.borderCrossing} crossing. ${country.borderNote}`,
        },
        {
            question: `What documents do I need for a taxi from ${d.origin} to ${d.destination}?`,
            answer: `Every passenger needs a valid passport (GCC citizens can usually travel with their national ID) and a valid visa or entry permit for the destination country. Saudi residents leaving the Kingdom need a valid exit and re-entry visa. Please check the latest entry rules for your nationality before travelling. We take care of all vehicle permits and cross-border insurance.`,
        },
        {
            question: "Is the fare per person or per vehicle?",
            answer: "The fare is per vehicle, not per person, and it is fixed when you book. It includes fuel, the driver, tolls and the vehicle's cross-border insurance. A sedan fits up to 3 passengers with luggage, while our Staria, H1 and GMC Yukon fit up to 7.",
        },
        {
            question: "Can we stop for prayer, food or rest on the way?",
            answer: `Yes. On a long cross-border drive we stop whenever you need to pray, eat or stretch your legs. Common stops on this route include ${country.restStops.join(", ")}.`,
        },
        isAirport
            ? fromRiyadh
                ? {
                    question: `What time should I leave Riyadh to catch my flight from ${place.code}?`,
                    answer: `We recommend arriving at ${place.fullName} at least 3 hours before an international departure. With a ${place.duration} drive plus border time, we will suggest a pickup time from Riyadh based on your flight schedule when you book.`,
                }
                : {
                    question: "What happens if my flight is delayed?",
                    answer: `We track your flight into ${place.fullName}. If it is delayed, your driver adjusts the pickup time and waits in the arrivals hall with a name board, at no extra charge.`,
                }
            : {
                question: `Do you also offer the ${reverseName} route?`,
                answer: `Yes. We run private taxis in both directions, and you can book a return trip on the same booking. See our ${reverseName} taxi page for details.`,
            },
    ];

    const heroTitle = `${d.routeName} Taxi – ${isAirport ? "Private Airport Transfer" : "Private Cross-Border Transfer"}`;

    return (
        <main className="bg-luxury-black min-h-screen text-white">
            <ServiceHero
                title={heroTitle}
                subtitle={`Riyadh ⇄ ${country.name} · Door to Door`}
                description={`A private car and professional driver from ${d.origin} to ${d.destination}, with border formalities handled for you.`}
                backgroundImage={isAirport ? "/services/airport_transfer_luxury.png" : "/services/intercity_jeddah_madinah.png"}
            />

            <div className="bg-zinc-900 border-b border-white/5">
                <Breadcrumbs />
            </div>

            {/* Overview + quick facts */}
            <section className="py-24 bg-white text-black">
                <div className="container mx-auto px-4 max-w-5xl text-center">
                    <span className="text-luxury-gold uppercase tracking-[0.2em] font-bold text-xs mb-4 block">
                        GCC Cross-Border Taxi
                    </span>
                    <h2 className="text-3xl md:text-5xl font-serif mb-6 text-black">
                        {d.origin} to <span className="text-luxury-gold">{d.destination}</span> by Private Taxi
                    </h2>
                    <p className="text-zinc-600 text-lg leading-relaxed mb-6 max-w-3xl mx-auto">
                        <Link href="/" className="text-luxury-gold hover:underline font-bold">Saudi Taxi</Link> runs private, door-to-door
                        transfers from {pickupText} to {dropoffText}. You travel in your own vehicle with an experienced driver who knows the
                        highway, the rest stops and the {country.borderCrossing} border procedures.
                    </p>
                    <p className="text-zinc-600 text-lg leading-relaxed mb-12 max-w-3xl mx-auto">{place.about}</p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
                        {[
                            { icon: <RouteIcon className="text-luxury-gold" />, label: "Distance", value: `≈ ${place.distanceKm} km` },
                            { icon: <Clock className="text-luxury-gold" />, label: "Drive Time", value: place.duration },
                            { icon: <ShieldCheck className="text-luxury-gold" />, label: "Border", value: country.borderCrossing },
                            { icon: <Users className="text-luxury-gold" />, label: "Vehicles", value: "Sedan, SUV, Van, Coaster" },
                        ].map((f) => (
                            <div key={f.label} className="bg-zinc-50 p-6 rounded-2xl border border-zinc-100">
                                <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center mb-4">{f.icon}</div>
                                <p className="text-xs uppercase tracking-widest text-zinc-400 font-bold mb-1">{f.label}</p>
                                <p className="font-bold text-black text-sm md:text-base">{f.value}</p>
                            </div>
                        ))}
                    </div>
                    <p className="text-zinc-400 text-xs mt-4 italic">
                        Distance and time are approximate and exclude border waiting time.
                    </p>
                </div>
            </section>

            {/* Journey */}
            <section className="py-24 bg-zinc-50 border-y border-zinc-200 text-black">
                <div className="container mx-auto px-4 max-w-4xl">
                    <h2 className="text-3xl font-serif text-center mb-4">Your {d.routeName} Journey</h2>
                    <p className="text-center text-zinc-500 mb-16 max-w-2xl mx-auto">
                        Route: {country.highway}{fromRiyadh ? "" : " (in reverse)"}.
                    </p>
                    <ol className="space-y-8">
                        <li className="flex gap-6">
                            <div className="w-10 h-10 rounded-full bg-luxury-gold flex items-center justify-center shrink-0">
                                {!fromRiyadh && isAirport ? <Plane size={16} className="text-black" /> : <MapPin size={16} className="text-black" />}
                            </div>
                            <div>
                                <h3 className="font-bold text-xl">Pickup in {fromRiyadh ? "Riyadh" : place.name}</h3>
                                <p className="text-zinc-500">Your driver meets you at {pickupText} and helps with your luggage.</p>
                            </div>
                        </li>
                        {legs.map((leg, i) => (
                            <li key={leg.title} className="flex gap-6">
                                <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center shrink-0 text-luxury-gold font-bold">
                                    {i + 1}
                                </div>
                                <div>
                                    <h3 className="font-bold text-xl">{leg.title}</h3>
                                    <p className="text-zinc-500">{leg.description}</p>
                                </div>
                            </li>
                        ))}
                        <li className="flex gap-6">
                            <div className="w-10 h-10 rounded-full bg-luxury-gold flex items-center justify-center shrink-0">
                                {fromRiyadh && isAirport ? <Plane size={16} className="text-black" /> : <MapPin size={16} className="text-black" />}
                            </div>
                            <div>
                                <h3 className="font-bold text-xl">Drop-off in {fromRiyadh ? place.name : "Riyadh"}</h3>
                                <p className="text-zinc-500">Direct drop-off at {dropoffText}.</p>
                            </div>
                        </li>
                    </ol>
                </div>
            </section>

            {/* Areas + border tips */}
            <section className="py-24 bg-white text-black">
                <div className="container mx-auto px-4 max-w-6xl grid md:grid-cols-2 gap-12">
                    <div>
                        <h2 className="text-3xl font-serif mb-6">
                            {isAirport ? `${place.code} Terminals and Nearby Areas` : `Areas We Cover in ${place.name}`}
                        </h2>
                        <p className="text-zinc-600 mb-6">
                            {fromRiyadh ? "Drop-off" : "Pickup"} is available anywhere in {place.name}, including:
                        </p>
                        <ul className="flex flex-wrap gap-3">
                            {place.areas.map((a) => (
                                <li key={a} className="px-4 py-2 rounded-full bg-zinc-100 text-sm font-medium border border-zinc-200">{a}</li>
                            ))}
                        </ul>
                        <p className="text-zinc-600 mt-6">
                            In Riyadh we {fromRiyadh ? "pick up" : "drop off"} anywhere in the city, including Olaya, Al Malqa, the Diplomatic
                            Quarter, KAFD and King Khalid International Airport.
                        </p>
                    </div>
                    <div className="bg-zinc-50 rounded-2xl p-8 border border-zinc-100">
                        <h2 className="text-2xl font-serif mb-6 flex items-center gap-3">
                            <FileText className="text-luxury-gold" /> Border and Travel Tips
                        </h2>
                        <ul className="space-y-4 text-zinc-600 text-sm">
                            <li className="flex gap-3"><ShieldCheck size={18} className="text-luxury-gold shrink-0 mt-0.5" /> Carry a valid passport and a visa or entry permit for {fromRiyadh ? country.name : "Saudi Arabia"}. GCC citizens can usually use their national ID.</li>
                            <li className="flex gap-3"><ShieldCheck size={18} className="text-luxury-gold shrink-0 mt-0.5" /> Saudi residents need a valid exit and re-entry visa before leaving the Kingdom.</li>
                            <li className="flex gap-3"><Car size={18} className="text-luxury-gold shrink-0 mt-0.5" /> We arrange the vehicle&apos;s cross-border permits and GCC insurance, so you only handle your own passport control.</li>
                            <li className="flex gap-3"><Clock size={18} className="text-luxury-gold shrink-0 mt-0.5" /> {country.borderNote}</li>
                            <li className="flex gap-3"><Coffee size={18} className="text-luxury-gold shrink-0 mt-0.5" /> Rest and prayer stops whenever you need them, usually at {country.restStops.join(", ")}.</li>
                        </ul>
                    </div>
                </div>
            </section>

            {relatedRoutes.length > 0 && (
                <PopularRoutesTable
                    title={fromRiyadh ? `More Riyadh to ${country.name} Taxi Routes` : `More ${country.name} to Riyadh Taxi Routes`}
                    routes={relatedRoutes}
                />
            )}

            {/* Fleet */}
            <section className="bg-zinc-50 py-24 border-t border-zinc-200">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <span className="text-luxury-gold uppercase tracking-[0.2em] font-bold text-xs mb-4 block">Choose Your Comfort</span>
                        <h2 className="text-3xl font-serif text-black mb-4">Vehicles for Long-Distance GCC Travel</h2>
                        <p className="text-zinc-500">Sedans for couples, 7-seaters for families and Coasters for groups.</p>
                    </div>
                    <FleetGrid />
                </div>
            </section>

            <FAQSection items={faqs} title={`${d.routeName} Taxi FAQ`} className="bg-white" darkContent={true} />

            {/* Internal links */}
            <section className="py-20 bg-zinc-900 text-white">
                <div className="container mx-auto px-4 max-w-5xl text-center">
                    <h2 className="text-3xl font-serif mb-8">Other Riyadh GCC Routes</h2>
                    <div className="flex flex-wrap justify-center gap-4 mb-8">
                        <Link href={reverseHref} className="px-5 py-3 rounded-full border border-luxury-gold text-luxury-gold hover:bg-luxury-gold hover:text-black transition-colors flex items-center gap-2">
                            {reverseName} Taxi <ArrowRight size={16} />
                        </Link>
                        {otherCountryRoutes.map(({ place: p, href }) => (
                            <Link key={href} href={href} className="px-5 py-3 rounded-full border border-white/20 hover:border-luxury-gold hover:text-luxury-gold transition-colors">
                                {fromRiyadh ? `Riyadh to ${p.name}` : `${p.name} to Riyadh`} Taxi
                            </Link>
                        ))}
                    </div>
                    <Link href="/riyadh" className="text-luxury-gold hover:underline font-bold">
                        View all Riyadh to GCC taxi routes
                    </Link>
                </div>
            </section>

            <CTASection
                title={<strong>Ready for your <span className="text-luxury-black">{d.routeName}</span> trip?</strong>}
                description="Share your pickup address, date and number of passengers on WhatsApp for a fixed-price quote."
                buttonText="Get Private Taxi Quote"
                showFeatures={true}
            />

            <script
                id={`route-schema-${route.slug}`}
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "TaxiService",
                        name: `${d.routeName} Taxi`,
                        url: `https://sauditaxi.cab/${route.slug}/`,
                        description: `Private cross-border taxi from ${d.origin} to ${d.destination}, approximately ${place.distanceKm} km.`,
                        provider: { "@type": "LocalBusiness", name: "Saudi Taxi", url: "https://sauditaxi.cab" },
                        areaServed: [
                            { "@type": "City", name: "Riyadh" },
                            isAirport
                                ? { "@type": "Airport", name: place.fullName, iataCode: place.code }
                                : { "@type": "City", name: place.name },
                        ],
                    }),
                }}
            />
        </main>
    );
}
