// Airport taxi pages that use the shared AirportPage template.
// (Jeddah and Madinah airport pages are older hand-written pages.)
// Drive times are approximate and depend on traffic; fares are never listed.

export interface AirportRoute {
    to: string;
    time: string;
    kind: 'city' | 'place';
}

export interface AirportFaq {
    question: string;
    answer: string;
}

export interface AirportInfo {
    /** served at /{citySlug}/airport-taxi/ */
    citySlug: string;
    city: string;
    /** city page for internal links */
    cityPage: string;
    name: string;
    code: string;
    title: string;
    description: string;
    heroImage: string;
    tagline: string;
    intro: string[];
    meeting: string;
    routes: AirportRoute[];
    tips: { title: string; text: string }[];
    faqs: AirportFaq[];
    geo: { lat: string; lng: string };
    related: { name: string; href: string }[];
}

const commonFaqs = (code: string, city: string): AirportFaq[] => [
    {
        question: `What happens if my flight into ${code} is delayed?`,
        answer: `We track your flight using the flight number you give us and adjust the pickup time to the actual landing time. You do not pay extra for a delay.`,
    },
    {
        question: `How much is a taxi from ${city} airport?`,
        answer: `The fare depends on your destination, the vehicle and the number of passengers. Send your flight number and destination on WhatsApp and we reply with a fixed price before you travel, with no meter and no hidden charges.`,
    },
];

export const AIRPORTS: AirportInfo[] = [
    {
        citySlug: 'riyadh',
        city: 'Riyadh',
        cityPage: '/riyadh-taxi/',
        name: 'King Khalid International Airport',
        code: 'RUH',
        title: 'Riyadh Airport Taxi – King Khalid (RUH) Transfers | Saudi Taxi',
        description: 'Private Riyadh airport taxi from King Khalid International Airport (RUH) to Olaya, KAFD, Diriyah and every Riyadh district, plus Qassim, Dammam and Makkah. Meet and greet, 24/7.',
        heroImage: '/services/airport_transfer_luxury.png',
        tagline: 'King Khalid International Airport (RUH)',
        intro: [
            'King Khalid International Airport (RUH) is the main gateway to Riyadh and one of the busiest airports in Saudi Arabia. It sits north of the city, so a pre-booked car is the easiest way to reach your hotel, office or home without waiting in a taxi queue.',
            'Saudi Taxi provides private RUH airport transfers to every district of Riyadh, including Olaya, KAFD, the Diplomatic Quarter and Diriyah, as well as long-distance trips to Qassim, Dammam, Al Ahsa, Makkah and Madinah. You get a fixed price before you fly and a driver who is already waiting when you land.',
        ],
        meeting: 'Your driver waits in the arrivals hall of your terminal holding a sign with your name. Before you land we send the driver\'s name, phone number and car plate on WhatsApp, so you can call them as soon as you switch on your phone.',
        routes: [
            { to: 'Olaya / Riyadh City Centre', time: '30–45 mins', kind: 'city' },
            { to: 'King Abdullah Financial District (KAFD)', time: '25–35 mins', kind: 'city' },
            { to: 'Diplomatic Quarter', time: '40–50 mins', kind: 'city' },
            { to: 'Diriyah', time: '35–45 mins', kind: 'place' },
            { to: 'Buraydah (Qassim)', time: 'About 3.5 hours', kind: 'city' },
            { to: 'Dammam', time: 'About 4 hours', kind: 'city' },
            { to: 'Makkah', time: 'About 9–10 hours', kind: 'city' },
        ],
        tips: [
            { title: 'Know your terminal', text: 'RUH has several terminals for different airlines. Tell us your flight number and we send the driver to the right one.' },
            { title: 'Avoid rush hour', text: 'Morning and evening rush hours can double the drive into central Riyadh. Your driver chooses the fastest route at the time.' },
            { title: 'Business travel', text: 'We can invoice companies and arrange regular airport pickups for staff and visitors.' },
        ],
        faqs: [
            { question: 'How long is the drive from Riyadh airport to Olaya?', answer: 'The drive from King Khalid International Airport to Olaya usually takes 30 to 45 minutes. At rush hour it can take longer.' },
            { question: 'Where will my driver meet me at Riyadh airport?', answer: 'Your driver waits in the arrivals hall of your terminal with a name sign. We send the driver\'s name, phone number and car plate on WhatsApp before you land.' },
            { question: 'Can I go straight from Riyadh airport to Makkah?', answer: 'Yes. We offer direct transfers from RUH to Makkah and Madinah, with rest and prayer stops on the way. The drive to Makkah takes about nine to ten hours.' },
            ...commonFaqs('RUH', 'Riyadh'),
        ],
        geo: { lat: '24.9576', lng: '46.6988' },
        related: [
            { name: 'Riyadh Taxi', href: '/riyadh-taxi/' },
            { name: 'Riyadh to GCC Taxi', href: '/riyadh/' },
            { name: 'Qassim Taxi', href: '/qassim/' },
            { name: 'Dammam Taxi', href: '/dammam/' },
        ],
    },
    {
        citySlug: 'dammam',
        city: 'Dammam',
        cityPage: '/dammam/',
        name: 'King Fahd International Airport',
        code: 'DMM',
        title: 'Dammam Airport Taxi – King Fahd (DMM) Transfers | Saudi Taxi',
        description: 'Private Dammam airport taxi from King Fahd International Airport (DMM) to Dammam, Al Khobar, Dhahran, Jubail, Al Ahsa and Bahrain. Fixed fares, meet and greet, 24/7.',
        heroImage: '/services/airport_transfer_luxury.png',
        tagline: 'King Fahd International Airport (DMM)',
        intro: [
            'King Fahd International Airport (DMM) serves the whole Eastern Province, including Dammam, Al Khobar, Dhahran, Qatif and Jubail. The airport is a long way from the cities it serves, so booking a private car in advance saves time and money.',
            'Saudi Taxi offers private DMM airport transfers to every Eastern Province city, as well as trips to Al Ahsa, Riyadh and Bahrain over the King Fahd Causeway. Your driver tracks your flight and waits for you in arrivals, whatever time you land.',
        ],
        meeting: 'Your driver waits in the arrivals hall holding a sign with your name. We send the driver\'s name, phone number and car plate on WhatsApp before you land.',
        routes: [
            { to: 'Dammam City', time: '30–45 mins', kind: 'city' },
            { to: 'Al Khobar', time: '45–60 mins', kind: 'city' },
            { to: 'Dhahran', time: '40–50 mins', kind: 'city' },
            { to: 'Jubail', time: 'About 1 hour', kind: 'city' },
            { to: 'Al Ahsa (Hofuf)', time: 'About 2 hours', kind: 'city' },
            { to: 'Bahrain (Manama)', time: 'About 1.5 hours + causeway', kind: 'city' },
            { to: 'Riyadh', time: 'About 4.5 hours', kind: 'city' },
        ],
        tips: [
            { title: 'Plan for the distance', text: 'DMM is far from the city centres. A pre-booked car with a fixed price avoids expensive airport taxis.' },
            { title: 'Going to Bahrain?', text: 'Carry your passport and visa. Your driver handles the vehicle paperwork at the King Fahd Causeway.' },
            { title: 'Compounds and offices', text: 'Share any gate or security details when you book, so your driver can take you right to the door.' },
        ],
        faqs: [
            { question: 'How far is King Fahd International Airport from Al Khobar?', answer: 'The drive from DMM to Al Khobar usually takes 45 to 60 minutes, depending on traffic and your exact address.' },
            { question: 'Can I take a taxi from Dammam airport to Bahrain?', answer: 'Yes. We drive directly from DMM to Bahrain over the King Fahd Causeway. The drive takes about one and a half hours plus the time at the causeway.' },
            ...commonFaqs('DMM', 'Dammam'),
        ],
        geo: { lat: '26.4712', lng: '49.7979' },
        related: [
            { name: 'Dammam Taxi', href: '/dammam/' },
            { name: 'Al Khobar Taxi', href: '/al-khobar/' },
            { name: 'Jubail Taxi', href: '/jubail/' },
            { name: 'Al Ahsa Taxi', href: '/al-ahsa/' },
        ],
    },
    {
        citySlug: 'taif',
        city: 'Taif',
        cityPage: '/taif/',
        name: 'Taif International Airport',
        code: 'TIF',
        title: 'Taif Airport Taxi – TIF to Makkah, Taif & Jeddah | Saudi Taxi',
        description: 'Private Taif airport taxi from Taif International Airport (TIF) to Taif city, Al Hada, Al Shafa, Makkah and Jeddah. Meet and greet, flight tracking and fixed fares, 24/7.',
        heroImage: '/services/intercity_jeddah_madinah.png',
        tagline: 'Taif International Airport (TIF)',
        intro: [
            'Taif International Airport (TIF) is a convenient alternative to Jeddah for travellers heading to Taif and, in some seasons, for pilgrims going on to Makkah. Saudi Taxi provides private transfers from TIF to hotels in Taif, the mountain resorts of Al Hada and Al Shafa, and directly to Makkah and Jeddah.',
            'Mountain roads need an experienced driver. Ours know the routes between Taif and Makkah well and drive them safely day and night, so you can relax after your flight.',
        ],
        meeting: 'Your driver waits in the arrivals hall holding a sign with your name. We send the driver\'s name, phone number and car plate on WhatsApp before you land.',
        routes: [
            { to: 'Taif City Centre', time: '20–30 mins', kind: 'city' },
            { to: 'Al Hada', time: '40–50 mins', kind: 'place' },
            { to: 'Al Shafa', time: 'About 1 hour', kind: 'place' },
            { to: 'Makkah (Haram area)', time: 'About 1.5–2 hours', kind: 'city' },
            { to: 'Jeddah', time: 'About 2.5 hours', kind: 'city' },
        ],
        tips: [
            { title: 'Umrah from Taif', text: 'If you are flying in for Umrah, the Miqat at As-Sayl Al-Kabir (Qarn al-Manazil) is on the way to Makkah. Tell us and your driver will stop.' },
            { title: 'Mountain resorts', text: 'Al Hada and Al Shafa are cooler than the city. Bring a light jacket in the evening.' },
            { title: 'Return trips', text: 'Book your return to TIF at the same time and we keep the same fixed price.' },
        ],
        faqs: [
            { question: 'How long is the drive from Taif airport to Makkah?', answer: 'The drive from Taif International Airport to the Haram area in Makkah usually takes one and a half to two hours.' },
            { question: 'Can the driver stop at the Miqat on the way to Makkah?', answer: 'Yes. The Miqat at As-Sayl Al-Kabir (Qarn al-Manazil) is on the road from Taif to Makkah. Tell us when you book and your driver will stop so you can enter Ihram.' },
            ...commonFaqs('TIF', 'Taif'),
        ],
        geo: { lat: '21.4834', lng: '40.5443' },
        related: [
            { name: 'Taif Taxi', href: '/taif/' },
            { name: 'Makkah Taxi', href: '/makkah/' },
            { name: 'Jeddah Airport Taxi', href: '/jeddah/airport-taxi/' },
            { name: 'Jeddah to Makkah Taxi', href: '/jeddah-to-makkah-taxi/' },
        ],
    },
];

export const getAirport = (citySlug: string) => AIRPORTS.find((a) => a.citySlug === citySlug)!;
