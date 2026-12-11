import Link from "next/link";
import { MessageCircle, BadgeCheck, CarFront, ArrowRight } from "lucide-react";
import { contactHelpers } from "@/lib/constants";

const steps = [
    {
        icon: MessageCircle,
        title: "Tell us your trip",
        text: "Book online or send your pickup, drop-off, date and number of passengers on WhatsApp.",
    },
    {
        icon: BadgeCheck,
        title: "Get a fixed price",
        text: "We reply with a clear, all-inclusive quote. Confirm it and receive your booking details.",
    },
    {
        icon: CarFront,
        title: "Meet your driver",
        text: "Your driver's name, phone and car plate are sent before pickup. Relax and enjoy the ride.",
    },
];

export function HowItWorks() {
    return (
        <section className="bg-white py-16 md:py-24" aria-labelledby="how-it-works-title">
            <div className="container mx-auto px-4 md:px-6">
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <span className="text-luxury-gold uppercase tracking-[0.3em] text-[11px] font-bold">Simple booking</span>
                    <h2 id="how-it-works-title" className="text-black text-3xl md:text-4xl leading-tight mt-3 mb-4">How It Works</h2>
                    <p className="text-gray-600">Three steps from first message to arrival. No apps, no surge pricing.</p>
                </div>

                <ol className="grid md:grid-cols-3 gap-6 md:gap-8 max-w-5xl mx-auto">
                    {steps.map((s, i) => (
                        <li key={s.title} className="relative rounded-2xl border border-gray-200 bg-gray-50/60 p-6 md:p-7">
                            <div className="flex items-center gap-3 mb-4">
                                <span className="h-11 w-11 rounded-xl bg-luxury-black text-luxury-gold flex items-center justify-center">
                                    <s.icon className="w-5 h-5" aria-hidden="true" />
                                </span>
                                <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Step {i + 1}</span>
                            </div>
                            <h3 className="text-black text-xl leading-snug mb-2 font-sans font-semibold">{s.title}</h3>
                            <p className="text-gray-600 text-[15px]">{s.text}</p>
                        </li>
                    ))}
                </ol>

                <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
                    <Link href="/booking" className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-luxury-black text-white font-semibold hover:bg-black/85 transition-colors">
                        Book Online <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <a href={contactHelpers.getWhatsAppUrl("Hi, I would like a price for a taxi.")} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-[#25D366] text-white font-semibold hover:bg-[#1ebe5a] transition-colors">
                        <MessageCircle className="w-4 h-4" aria-hidden="true" /> Get a Quote on WhatsApp
                    </a>
                </div>
            </div>
        </section>
    );
}
