
export default function SchemaOrg() {
    const taxiSchema = {
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        "@id": "https://sauditaxi.cab/#localbusiness",
        "additionalType": [
            "https://schema.org/TaxiService",
            "https://schema.org/PublicTransport"
        ],
        "mainEntityOfPage": "https://sauditaxi.cab",
        "name": "Saudi Taxi",
        "image": "https://sauditaxi.cab/og-image.png",
        "url": "https://sauditaxi.cab",
        "email": "info@sauditaxi.cab",
        "paymentAccepted": "Cash, Credit Card, Apple Pay",
        "currenciesAccepted": "SAR, USD",
        "hasMap": {
            "@type": "Map",
            "@id": "https://g.page/r/CbVn_1c_mHFrEAE",
            "url": "https://g.page/r/CbVn_1c_mHFrEAE"
        },
        "telephone": "+966548174726",
        "priceRange": "$$",
        "address": {
            "@type": "PostalAddress",
            "streetAddress": "حي الجامعة, MEJA3707، 3707 شارع المنيرة، 6806",
            "addressLocality": "Makkah",
            "postalCode": "24242",
            "addressCountry": "SA",
            "addressRegion": "Makkah Region"
        },
        "geo": {
            "@type": "GeoCoordinates",
            "latitude": 21.4083333,
            "longitude": 39.8666666
        },
        "openingHoursSpecification": {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
                "Sunday"
            ],
            "opens": "00:00",
            "closes": "23:59"
        },
        "areaServed": [
            {
                "@type": "City",
                "@id": "http://www.wikidata.org/entity/Q5806",
                "name": "Makkah"
            },
            {
                "@type": "City",
                "@id": "http://www.wikidata.org/entity/Q35484",
                "name": "Madinah"
            },
            {
                "@type": "City",
                "@id": "http://www.wikidata.org/entity/Q37038",
                "name": "Jeddah"
            },
            {
                "@type": "City",
                "@id": "http://www.wikidata.org/entity/Q168532",
                "name": "Taif"
            },
            {
                "@type": "AdministrativeArea",
                "@id": "http://www.wikidata.org/entity/Q851",
                "name": "Saudi Arabia"
            }
        ],
        "sameAs": [
            "https://www.snapchat.com/add/sauditaxicab",
            "https://www.quora.com/profile/Saudi-Taxi-1",
            "https://www.pinterest.com/sauditaxicab/",
            "https://www.youtube.com/channel/UCJFtqjUo7W899VhS2tzpujw",
            "https://www.tiktok.com/@sauditaxiservice",
            "https://www.linkedin.com/company/saudi-taxi/",
            "https://www.trustpilot.com/review/sauditaxi.cab",
            "https://g.page/r/CbVn_1c_mHFrEAE"
        ],
        "hasOfferCatalog": {
            "@type": "OfferCatalog",
            "name": "Taxi Services",
            "itemListElement": [
                {
                    "@type": "Offer",
                    "itemOffered": {
                        "@type": "Service",
                        "name": "Umrah Taxi Transfers",
                        "description": "Premium taxi service between Jeddah Airport, Makkah, and Madinah for Umrah pilgrims."
                    }
                },
                {
                    "@type": "Offer",
                    "itemOffered": {
                        "@type": "Service",
                        "name": "Airport Transfers",
                        "description": "24/7 designated airport pickup and drop-off services for Jeddah (KAIA) and Madinah (Prince Mohammad Bin Abdulaziz) airports."
                    }
                },
                {
                    "@type": "Offer",
                    "itemOffered": {
                        "@type": "Service",
                        "name": "Intercity Travel",
                        "description": "Comfortable long-distance taxi travel between all major cities in Saudi Arabia including Makkah, Madinah, Jeddah, Riyadh, and Taif."
                    }
                }
            ]
        },
        "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": "5.0",
            "reviewCount": "1200",
            "bestRating": "5",
            "worstRating": "1"
        },
        "review": [
            {
                "@type": "Review",
                "author": {
                    "@type": "Person",
                    "name": "Ahmed Al-Farsi"
                },
                "datePublished": "2024-01-15",
                "reviewBody": "Excellent service for our Umrah trip. The driver picked us up from Jeddah airport on time and the GMC was very comfortable for my family. Highly recommended for families.",
                "reviewRating": {
                    "@type": "Rating",
                    "ratingValue": "5",
                    "bestRating": "5",
                    "worstRating": "1"
                }
            },
            {
                "@type": "Review",
                "author": {
                    "@type": "Person",
                    "name": "Fatima Khan"
                },
                "datePublished": "2024-01-08",
                "reviewBody": "We booked a Staria for our Ziyarat in Madinah. The driver was very polite and knew all the historical places. The car was clean and spacious. Perfect pilgrim experience.",
                "reviewRating": {
                    "@type": "Rating",
                    "ratingValue": "5",
                    "bestRating": "5",
                    "worstRating": "1"
                }
            }
        ]
    }

    const organizationSchema = {
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": "https://sauditaxi.cab/#organization",
        "name": "Saudi Taxi",
        "url": "https://sauditaxi.cab",
        "logo": "https://sauditaxi.cab/logo/logo-gold.png",
        "sameAs": [
            "https://www.snapchat.com/add/sauditaxicab",
            "https://www.quora.com/profile/Saudi-Taxi-1",
            "https://www.pinterest.com/sauditaxicab/",
            "https://www.youtube.com/channel/UCJFtqjUo7W899VhS2tzpujw",
            "https://www.tiktok.com/@sauditaxiservice",
            "https://www.linkedin.com/company/saudi-taxi/",
            "https://www.trustpilot.com/review/sauditaxi.cab",
            "https://g.page/r/CbVn_1c_mHFrEAE"
        ],
        "contactPoint": {
            "@type": "ContactPoint",
            "telephone": "+966548174726",
            "contactType": "customer service",
            "email": "info@sauditaxi.cab",
            "contactOption": "TollFree",
            "areaServed": "SA",
            "availableLanguage": ["English", "Arabic", "Urdu"]
        }
    }

    return (
        <>
            <script type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(taxiSchema) }}
            />
            <script type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
            />
            {/* FAQPage schema is not added site-wide: each page's FAQSection adds one
                that matches the questions shown on that page (two per page is an error). */}
        </>
    )
}
