import Link from "next/link";
import { MapPin } from "lucide-react";
import { ALL_CITY_LINKS } from "@/lib/cities";

// Four display zones keep the grid even; each lists its city pages.
const ZONES: { name: string; cities: string[] }[] = [
    { name: 'Holy Cities & West Coast', cities: ['Makkah', 'Madinah', 'Jeddah', 'Taif', 'Yanbu'] },
    { name: 'Central & North', cities: ['Riyadh', 'Riyadh to GCC', 'Qassim', 'Hail', 'Tabuk', 'AlUla'] },
    { name: 'Eastern Province', cities: ['Dammam', 'Al Khobar', 'Jubail', 'Al Ahsa'] },
    { name: 'South & Asir', cities: ['Abha', 'Jazan', 'Najran'] },
];
const groups = Object.fromEntries(
    ZONES.map((z) => [z.name, z.cities.map((n) => ALL_CITY_LINKS.find((c) => c.name === n)!).filter(Boolean)])
);

export function CitiesWeCover() {
    return (
        <section className="py-20 md:py-24 bg-white" aria-labelledby="cities-title">
            <div className="container mx-auto px-4">
                <div className="max-w-3xl mx-auto text-center mb-12">
                    <span className="text-luxury-gold-dark uppercase tracking-[0.2em] font-bold text-xs block mb-3">Kingdom-Wide Coverage</span>
                    <h2 id="cities-title" className="text-black text-3xl md:text-4xl leading-tight mb-4">Taxi Service in Every Major Saudi City</h2>
                    <p className="text-[rgb(31,33,43)] text-[16px] leading-[26px]">
                        From Riyadh and the Eastern Province to Jeddah, the Holy Cities, AlUla and the Asir mountains, we provide private airport transfers, city rides and intercity trips in every region of Saudi Arabia, and onward to the GCC.
                    </p>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
                    {Object.entries(groups).map(([region, cities]) => (
                        <div key={region} className="rounded-xl border border-zinc-200 bg-zinc-50 p-6">
                            <h3 className="text-black text-lg leading-snug font-sans font-bold mb-4">{region}</h3>
                            <ul className="grid gap-2">
                                {cities.map((c) => (
                                    <li key={c.href}>
                                        <Link href={`${c.href}/`} className="inline-flex items-center gap-2 text-zinc-700 hover:text-luxury-gold-dark">
                                            <MapPin className="w-4 h-4 text-luxury-gold-dark shrink-0" aria-hidden="true" />
                                            {c.name} Taxi
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
