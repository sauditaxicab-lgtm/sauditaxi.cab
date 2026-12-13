"use client";

import { BookingWidget } from "./BookingWidget";
import { motion } from "framer-motion";
import { ShieldCheck, Clock, UserCheck, Plane, Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { BUSINESS_CONFIG, contactHelpers } from "@/lib/constants";
import Image from "next/image";

export function HeroSection() {
    return (
        <section className="relative min-h-[90dvh] lg:min-h-[85vh] flex flex-col justify-center bg-luxury-black overflow-hidden">
            {/* Background Image Layer */}
            <div className="absolute inset-0 z-0 scale-105 blur-[2px]">
                <Image
                    src="/hero_premium_bg.png"
                    alt="Luxury Taxi Background"
                    fill
                    className="object-cover object-center"
                    priority
                />
                {/* Darker Primary Overlay for Text Contrast */}
                <div className="absolute inset-0 bg-black/65"></div>

                {/* Cinematic Gradients */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-black/90"></div>

                {/* Side Shadows to focus center/right */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/60"></div>

                {/* Aggressive radial vignette to highlight the center booking area */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,transparent_20%,black_100%)] opacity-60"></div>

                {/* Bottom blend */}
                <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-luxury-black to-transparent"></div>
            </div>

            <div className="container mx-auto px-6 lg:px-12 relative z-10 py-16 md:py-24">
                <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-10">

                    {/* Left Section: Heading & Content */}
                    <div className="text-center lg:text-left flex flex-col items-center lg:items-start max-w-2xl">
                        <motion.div
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.45, ease: "easeOut" }}
                            className="flex flex-col items-center lg:items-start"
                        >
                            <span className="inline-block px-4 py-2 bg-luxury-gold text-black text-[10px] md:text-xs font-black uppercase tracking-[0.3em] rounded-sm mb-8 shadow-2xl shadow-gold/20 transform -rotate-1">
                                Saudi Arabia &amp; GCC Transport
                            </span>

                            <p className="text-luxury-gold italic text-lg sm:text-2xl font-serif mb-3">Experience the best</p>
                            <h1 className="text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)] mb-6 font-serif tracking-tight font-normal">
                                <span className="block text-[38px] sm:text-5xl lg:text-[60px] leading-[1.1]">Saudi Taxi Service</span>
                                <span className="block mt-4 text-xl sm:text-2xl lg:text-[28px] leading-snug text-white/90">
                                    Airport, Intercity, Umrah &amp; GCC Transfers <span className="text-luxury-gold">Across Saudi Arabia</span>
                                </span>
                            </h1>

                            <div className="h-1 w-24 bg-luxury-gold mb-7 rounded-full"></div>

                            <p className="text-white/80 text-[16px] font-normal leading-[24px] max-w-2xl mb-8 drop-shadow-md text-center lg:text-left">
                                One private driver for every trip in the Kingdom: <strong>airport pickups</strong> at Jeddah, Riyadh, Madinah, Dammam and Taif, <strong>intercity taxi</strong> between Riyadh, Jeddah, Makkah, Madinah and the Eastern Province, <strong>Umrah transfers</strong>, and <strong>cross-border rides</strong> to Dubai, Doha, Bahrain, Kuwait and Muscat.
                                <span className="block mt-4 text-luxury-gold font-bold uppercase tracking-widest text-sm">✓ Fixed 2026 Rates ✓ Professional Drivers</span>
                            </p>

                            {/* Fast contact for people who prefer to talk */}
                            <div className="flex flex-col sm:flex-row gap-3 mb-8 w-full sm:w-auto">
                                <a href={contactHelpers.getWhatsAppUrl('Hi, I would like to book a taxi.')} target="_blank" rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full bg-[#25D366] text-white font-semibold shadow-lg shadow-black/30 hover:bg-[#1ebe5a] transition-colors">
                                    <FaWhatsapp className="w-5 h-5" aria-hidden="true" /> WhatsApp Booking
                                </a>
                                <a href={contactHelpers.getPhoneUrl()}
                                    className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full border border-white/25 bg-white/5 text-white font-semibold backdrop-blur hover:bg-white/10 transition-colors">
                                    <Phone className="w-4 h-4 text-luxury-gold" aria-hidden="true" /> {BUSINESS_CONFIG.PHONE_DISPLAY}
                                </a>
                            </div>

                            {/* Trust Badge - Enhanced Premium Look */}
                            <div
                                className="group relative flex flex-col md:flex-row items-center gap-6 p-1 rounded-3xl bg-gradient-to-r from-luxury-gold/40 via-white/10 to-transparent backdrop-blur-xl border border-white/10 shadow-3xl"
                            >
                                <div className="bg-black/40 px-6 py-4 rounded-2xl flex flex-col items-center justify-center border border-white/5">
                                    <div className="flex items-center gap-1 text-luxury-gold mb-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <span key={star} className="text-sm md:text-lg">★</span>
                                        ))}
                                    </div>
                                    <p className="text-white font-black text-lg">4.9/5</p>
                                </div>
                                <div className="pr-8 py-2 text-center md:text-left">
                                    <p className="text-white font-bold text-sm md:text-base mb-0.5 tracking-tight">
                                        Trusted by 15,000+ Travelers
                                    </p>
                                    <p className="text-white/50 text-[10px] md:text-xs uppercase tracking-[0.2em] font-medium">
                                        Verified Taxi Booking Across KSA &amp; GCC
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    {/* Right Section: Widget Container */}
                    <div className="w-full lg:w-auto flex items-center justify-center lg:justify-end xl:pr-10">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.99, y: 8 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{ duration: 0.45, delay: 0.1 }}
                            className="w-full max-w-[360px] relative group"
                        >
                            {/* Visual Anchor: Animated Glow behind widget */}
                            <div className="absolute -inset-1 bg-gradient-to-r from-luxury-gold/30 to-transparent opacity-30 blur-2xl group-hover:opacity-50 transition duration-1000"></div>

                            {/* Grounding Shadow */}
                            <div className="absolute -bottom-10 left-10 right-10 h-10 bg-black/40 blur-3xl opacity-60"></div>

                            <div className="relative z-30 shadow-[0_40px_80px_rgba(0,0,0,0.6)] rounded-3xl overflow-hidden glass-panel">
                                <BookingWidget />
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Bottom Trust Icons - Streamlined */}
            <div className="mt-auto relative z-20 border-t border-white/5 bg-black/60 backdrop-blur-xl">
                <div className="container mx-auto px-4 py-4 md:py-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { icon: UserCheck, text: "Licensed Drivers" },
                            { icon: ShieldCheck, text: "Fully Insured" },
                            { icon: Plane, text: "Airport Meet and Greet" },
                            { icon: Clock, text: "On-Time Guarantee" },
                        ].map((item, index) => (
                            <div
                                key={index}
                                className="flex items-center justify-center gap-2 text-white/70 hover:text-white transition-colors cursor-default"
                            >
                                <item.icon className="text-luxury-gold/80 w-4 h-4" />
                                <span className="text-[10px] md:text-xs font-semibold uppercase tracking-widest">
                                    {item.text}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
