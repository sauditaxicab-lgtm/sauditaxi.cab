import type { Metadata } from 'next';
import { HeroSection } from "@/components/home/HeroSection";
import { SaudiArabiaSection } from "@/components/home/SaudiArabiaSection";
import { IntroductionSection } from "@/components/home/IntroductionSection";
import { TwentyFourSeven } from "@/components/home/TwentyFourSeven";
import { FourPillars } from "@/components/home/FourPillars";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { VehicleFleet } from "@/components/home/VehicleFleet";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { InformationSection } from "@/components/home/InformationSection";
import { PopularRoutesTable } from "@/components/services/PopularRoutesTable";
import { FAQSection } from "@/components/home/FAQSection";
import { CTASection } from "@/components/home/CTASection";
import { EEATBlock } from "@/components/home/EEATBlock";
import { ComparisonChart } from "@/components/home/ComparisonChart";
import { HowItWorks } from "@/components/home/HowItWorks";
import { GccRoutesBanner } from "@/components/home/GccRoutesBanner";
import { CitiesWeCover } from "@/components/home/CitiesWeCover";
import { ALL_CITY_LINKS } from "@/lib/cities";
import { enAlternates } from '@/lib/ar/content';

// Server component: the Navbar and Footer come from ConditionalLayout (rendering
// them here too put two navbars on the homepage).
export const metadata: Metadata = { alternates: enAlternates('') };

export default function Home() {
  return (
    <div className="min-h-screen relative selection:bg-luxury-gold selection:text-black">
      {/* 1. Book: hero with booking form */}
      <HeroSection />

      {/* 2. What we do and what it costs */}
      <ServicesGrid />
      <CitiesWeCover />
      <GccRoutesBanner />
      <PopularRoutesTable title="Popular Taxi Routes in Saudi Arabia & the GCC" preset="nationwide" />
      <HowItWorks />

      {/* 3. Cars and proof */}
      <VehicleFleet />
      <FourPillars />
      <ReviewsSection />

      {/* 4. Detail for readers and search engines */}
      <SaudiArabiaSection />
      <IntroductionSection />
      <TwentyFourSeven />
      <EEATBlock />
      <ComparisonChart />
      <InformationSection />
      <FAQSection />

      <CTASection />

      {/* AI-First SEO Schema Layer */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "TaxiService",
          "name": "Saudi Taxi – Airport, Intercity, Umrah & GCC Transfers",
          "alternateName": "SaudiTaxi.cab",
          "description": "Private 24/7 taxi service across Saudi Arabia: airport transfers in Jeddah, Riyadh, Madinah, Dammam and Taif, intercity rides between every major city, Umrah transfers, and cross-border trips to the UAE, Qatar, Bahrain, Kuwait and Oman.",
          "url": "https://sauditaxi.cab",
          "logo": "https://sauditaxi.cab/logo.png",
          "areaServed": [{ "@type": "Country", "name": "Saudi Arabia" }, ...ALL_CITY_LINKS.filter((c) => !c.name.includes(" to ")).map((c) => ({ "@type": "City", "name": c.name })), ...["United Arab Emirates", "Qatar", "Bahrain", "Kuwait", "Oman"].map((name) => ({ "@type": "Country", name }))],
          "hasOfferCatalog": {
            "@type": "OfferCatalog",
            "name": "Transport Categories",
            "itemListElement": [
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service",
                  "name": "Airport Transfers in Saudi Arabia"
                }
              },
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service",
                  "name": "Intercity Taxi Between Saudi Cities"
                }
              },
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service",
                  "name": "Umrah Transfers: Jeddah, Makkah and Madinah"
                }
              },
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Service",
                  "name": "GCC Cross-Border Taxi from Riyadh"
                }
              }
            ]
          },
          "address": {
            "@type": "PostalAddress",
            "addressLocality": "Jeddah",
            "addressRegion": "Makkah Province",
            "addressCountry": "SA"
          },
          "telephone": "+966548174726",
          "priceRange": "$$$"
        })
      }} />
    </div>
  );
}
