// Saudi cities served outside the Makkah / Madinah / Jeddah / Taif / Riyadh hubs.
// Distances and drive times are approximate road figures and vary with traffic.
// Fares are never listed: every route is "Ask for Price".

export interface CityRoute {
    from: string;
    to: string;
    time: string;
    kind: 'airport' | 'city' | 'place';
}

export interface CityFaq {
    question: string;
    answer: string;
}

export interface SaudiCity {
    slug: string;
    name: string;
    region: string;
    /** "Eastern Province", used in the hero subtitle */
    tagline: string;
    title: string;
    description: string;
    heroImage: string;
    airport: { name: string; code: string; drive: string };
    intro: string[];
    routes: CityRoute[];
    places: { name: string; note: string }[];
    areas: string[];
    faqs: CityFaq[];
    geo: { lat: string; lng: string };
    wikidata?: string;
    nearby: string[]; // slugs of other city pages
}

const commonFaqs = (city: string): CityFaq[] => [
    {
        question: `How much is a taxi in ${city}?`,
        answer: `Fares depend on the distance, the vehicle and the number of passengers. Send us your pickup, drop-off and date on WhatsApp and we will reply with a fixed price before the trip, with no meter and no hidden charges.`,
    },
    {
        question: `Can I book a ${city} taxi in advance?`,
        answer: `Yes. You can book online, on WhatsApp or by phone, from a few hours to several months ahead. We confirm the booking and send your driver's name and number before pickup.`,
    },
];

export const SAUDI_CITIES: SaudiCity[] = [
    {
        // /riyadh is the GCC cross-border hub; this is the in-Kingdom Riyadh page.
        slug: 'riyadh-taxi',
        name: 'Riyadh',
        region: 'Riyadh Province',
        tagline: 'The Capital',
        title: 'Riyadh Taxi – KKIA Airport & Intercity Rides | Saudi Taxi',
        description: 'Private Riyadh taxi for King Khalid International Airport (RUH) transfers, city rides, Diriyah tours and trips to Qassim, Dammam, Makkah and Madinah. 24/7.',
        heroImage: '/city_night_luxury_bg.png',
        airport: { name: 'King Khalid International Airport', code: 'RUH', drive: '30–45 mins' },
        intro: [
            'Riyadh is the capital of Saudi Arabia and its largest city, with business districts such as Olaya and KAFD, the Diplomatic Quarter and fast-growing attractions like Diriyah and Boulevard City. Saudi Taxi provides private transfers from King Khalid International Airport (RUH), rides across the city and long-distance trips to every region of the Kingdom.',
            'Many of our Riyadh passengers are heading for Umrah. We offer comfortable long-distance transfers from Riyadh to Makkah and Madinah with rest and prayer stops, as well as trips to Qassim, Dammam and Al Ahsa. For journeys to Dubai, Doha, Bahrain or Kuwait, see our Riyadh to GCC taxi service.',
        ],
        routes: [
            { from: 'King Khalid Airport (RUH)', to: 'Riyadh City (Olaya)', time: '30–45 mins', kind: 'airport' },
            { from: 'Riyadh', to: 'Diriyah', time: '20–30 mins', kind: 'place' },
            { from: 'Riyadh', to: 'Buraydah (Qassim)', time: 'About 3.5 hours', kind: 'city' },
            { from: 'Riyadh', to: 'Al Ahsa (Hofuf)', time: 'About 3.5 hours', kind: 'city' },
            { from: 'Riyadh', to: 'Dammam', time: 'About 4 hours', kind: 'city' },
            { from: 'Riyadh', to: 'Madinah', time: 'About 9 hours', kind: 'city' },
            { from: 'Riyadh', to: 'Makkah', time: 'About 9–10 hours', kind: 'city' },
        ],
        places: [
            { name: 'Diriyah (At-Turaif)', note: 'Birthplace of the Saudi state and a UNESCO World Heritage site.' },
            { name: 'Masmak Fort', note: 'Historic mud-brick fort in old Riyadh.' },
            { name: 'Kingdom Centre', note: 'Landmark tower with a sky bridge and shopping mall.' },
            { name: 'Edge of the World', note: 'Dramatic cliffs north-west of the city; a half-day trip.' },
        ],
        areas: ['Olaya', 'KAFD', 'Diplomatic Quarter', 'Al Malqa', 'Al Yasmin', 'Hittin', 'Al Nakheel', 'Al Sahafa', 'Diriyah', 'Al Murabba'],
        faqs: [
            { question: 'How far is King Khalid International Airport from Riyadh city?', answer: 'King Khalid International Airport (RUH) is north of the city. The drive to Olaya and central Riyadh usually takes 30 to 45 minutes, depending on traffic.' },
            { question: 'Can I take a taxi from Riyadh to Makkah for Umrah?', answer: 'Yes. The drive from Riyadh to Makkah takes about nine to ten hours. We use comfortable vehicles and include rest and prayer stops, and can stop at the Miqat for Ihram.' },
            { question: 'Do you also go from Riyadh to Dubai, Bahrain or Qatar?', answer: 'Yes. See our Riyadh to GCC taxi page for cross-border transfers to the UAE, Qatar, Bahrain, Kuwait and Oman.' },
            ...commonFaqs('Riyadh'),
        ],
        geo: { lat: '24.7136', lng: '46.6753' },
        wikidata: 'Q3692',
        nearby: ['qassim', 'al-ahsa', 'dammam'],
    },
    {
        slug: 'dammam',
        name: 'Dammam',
        region: 'Eastern Province',
        tagline: 'Eastern Province Capital',
        title: 'Dammam Taxi – Airport, Bahrain & Intercity | Saudi Taxi',
        description: 'Book a private Dammam taxi for King Fahd International Airport (DMM), Al Khobar, Jubail, Bahrain and Riyadh. Fixed fares, professional drivers, available 24/7.',
        heroImage: '/services/corporate_travel.png',
        airport: { name: 'King Fahd International Airport', code: 'DMM', drive: '30–45 mins' },
        intro: [
            'Dammam is the capital of the Eastern Province and, together with Al Khobar and Dhahran, forms one of the largest business areas in Saudi Arabia. Saudi Taxi provides private transfers from King Fahd International Airport (DMM), rides across the Dammam metropolitan area and long-distance trips to Riyadh, Al Ahsa and Jubail.',
            'Many of our Dammam passengers travel on to Bahrain over the King Fahd Causeway. Our drivers know the causeway procedures and plan your departure around the busiest crossing times, so business travellers and families arrive on schedule.',
        ],
        routes: [
            { from: 'King Fahd Airport (DMM)', to: 'Dammam City', time: '30–45 mins', kind: 'airport' },
            { from: 'Dammam', to: 'Al Khobar', time: '20–30 mins', kind: 'city' },
            { from: 'Dammam', to: 'Bahrain (Manama)', time: 'About 1–1.5 hours + causeway', kind: 'city' },
            { from: 'Dammam', to: 'Jubail', time: 'About 1 hour', kind: 'city' },
            { from: 'Dammam', to: 'Al Ahsa (Hofuf)', time: 'About 1.5–2 hours', kind: 'city' },
            { from: 'Dammam', to: 'Riyadh', time: 'About 4 hours', kind: 'city' },
        ],
        places: [
            { name: 'Dammam Corniche', note: 'Seafront promenade and parks along the Arabian Gulf.' },
            { name: 'King Fahd Park', note: 'One of the largest parks in the Eastern Province.' },
            { name: 'Marjan Island', note: 'Man-made island with walkways and sea views.' },
            { name: 'Heritage Village', note: 'Traditional architecture and local restaurants on the corniche.' },
        ],
        areas: ['Al Faisaliyah', 'Al Shati', 'Al Mazruiyah', 'Al Badiyah', 'Dammam Port', 'Dhahran', 'Qatif', 'Saihat'],
        faqs: [
            { question: 'How far is King Fahd International Airport from Dammam?', answer: 'King Fahd International Airport (DMM) is north-west of Dammam. The drive to the city usually takes 30 to 45 minutes depending on traffic and your exact address.' },
            { question: 'Can I take a taxi from Dammam to Bahrain?', answer: 'Yes. We offer private transfers from Dammam to Bahrain over the King Fahd Causeway. Bring a valid passport and visa for Bahrain; your driver handles the vehicle paperwork at the crossing.' },
            ...commonFaqs('Dammam'),
        ],
        geo: { lat: '26.4207', lng: '50.0888' },
        wikidata: 'Q170293',
        nearby: ['al-khobar', 'jubail', 'al-ahsa'],
    },
    {
        slug: 'al-khobar',
        name: 'Al Khobar',
        region: 'Eastern Province',
        tagline: 'Gateway to Bahrain',
        title: 'Al Khobar Taxi – Airport & Bahrain Transfers | Saudi Taxi',
        description: 'Private Al Khobar taxi to King Fahd International Airport, Dammam, Dhahran, Bahrain and Riyadh. Fixed fares, clean cars and professional drivers 24/7.',
        heroImage: '/services/vip_transport.png',
        airport: { name: 'King Fahd International Airport', code: 'DMM', drive: '45–60 mins' },
        intro: [
            'Al Khobar is the Eastern Province\'s leading shopping and dining city and the closest Saudi city to the King Fahd Causeway. Saudi Taxi offers private transfers between Al Khobar, King Fahd International Airport (DMM), Dammam, Dhahran and Bahrain.',
            'Our drivers serve hotels along the Khobar Corniche, offices in Dhahran and residential compounds across the area. Whether you need a daily business car, an airport pickup or a family trip to Bahrain, you get a fixed price before you travel.',
        ],
        routes: [
            { from: 'King Fahd Airport (DMM)', to: 'Al Khobar', time: '45–60 mins', kind: 'airport' },
            { from: 'Al Khobar', to: 'Bahrain (Manama)', time: 'About 1 hour + causeway', kind: 'city' },
            { from: 'Al Khobar', to: 'Dammam', time: '20–30 mins', kind: 'city' },
            { from: 'Al Khobar', to: 'Dhahran', time: '15–20 mins', kind: 'city' },
            { from: 'Al Khobar', to: 'Al Ahsa (Hofuf)', time: 'About 1.5 hours', kind: 'city' },
            { from: 'Al Khobar', to: 'Riyadh', time: 'About 4 hours', kind: 'city' },
        ],
        places: [
            { name: 'Khobar Corniche', note: 'Waterfront walkway with cafés and family parks.' },
            { name: 'Ithra (King Abdulaziz Center)', note: 'Landmark cultural centre in nearby Dhahran.' },
            { name: 'Half Moon Bay', note: 'Popular beach area south of the city.' },
            { name: 'Khobar Water Tower', note: 'City landmark on the corniche.' },
        ],
        areas: ['Al Ulaya', 'Al Rakah', 'Al Aqrabiyah', 'Corniche', 'Dhahran', 'Thuqbah', 'Al Hizam Al Akhdar', 'Half Moon Bay'],
        faqs: [
            { question: 'How long does it take from Al Khobar to Bahrain by taxi?', answer: 'The drive from Al Khobar to Manama is about one hour plus the time at the King Fahd Causeway, which varies by day. Weekend evenings are usually the busiest.' },
            { question: 'Do you pick up from compounds and hotels in Al Khobar?', answer: 'Yes. We pick up from hotels, residential compounds and offices across Al Khobar and Dhahran. Please share any gate or security details when you book.' },
            ...commonFaqs('Al Khobar'),
        ],
        geo: { lat: '26.2172', lng: '50.1971' },
        wikidata: 'Q271582',
        nearby: ['dammam', 'jubail', 'al-ahsa'],
    },
    {
        slug: 'jubail',
        name: 'Jubail',
        region: 'Eastern Province',
        tagline: 'Industrial City on the Gulf',
        title: 'Jubail Taxi – Dammam Airport & Intercity | Saudi Taxi',
        description: 'Private Jubail taxi to King Fahd International Airport (DMM), Dammam, Al Khobar and Riyadh. Reliable transfers for business travellers and families, 24/7.',
        heroImage: '/services/corporate_travel.png',
        airport: { name: 'King Fahd International Airport', code: 'DMM', drive: 'About 1 hour' },
        intro: [
            'Jubail is home to one of the world\'s largest industrial cities and attracts engineers, contractors and business visitors all year. Saudi Taxi provides punctual transfers between Jubail Industrial City, King Fahd International Airport (DMM), Dammam and Al Khobar.',
            'We understand shift schedules and early flights, so our drivers are available around the clock. For teams and site visits we offer larger vehicles such as the Toyota HiAce and Toyota Coaster.',
        ],
        routes: [
            { from: 'King Fahd Airport (DMM)', to: 'Jubail', time: 'About 1 hour', kind: 'airport' },
            { from: 'Jubail', to: 'Dammam', time: 'About 1 hour', kind: 'city' },
            { from: 'Jubail', to: 'Al Khobar', time: 'About 1–1.25 hours', kind: 'city' },
            { from: 'Jubail', to: 'Riyadh', time: 'About 5 hours', kind: 'city' },
        ],
        places: [
            { name: 'Al Fanateer Beach', note: 'Long beach and corniche in Jubail Industrial City.' },
            { name: 'Jubail Corniche', note: 'Seafront promenade in the old town.' },
        ],
        areas: ['Jubail Industrial City', 'Jubail Old Town', 'Al Fanateer', 'Al Deffi', 'Jalmudah', 'Ras Al Khair'],
        faqs: [
            { question: 'How far is Jubail from King Fahd International Airport?', answer: 'The drive from King Fahd International Airport (DMM) to Jubail usually takes about one hour, depending on your exact location in Jubail.' },
            { question: 'Can you provide transport for work teams in Jubail?', answer: 'Yes. We provide vans and small buses for teams, contractors and site visits, including regular scheduled pickups. Contact us for a quote.' },
            ...commonFaqs('Jubail'),
        ],
        geo: { lat: '27.0046', lng: '49.6460' },
        nearby: ['dammam', 'al-khobar', 'al-ahsa'],
    },
    {
        slug: 'al-ahsa',
        name: 'Al Ahsa',
        region: 'Eastern Province',
        tagline: 'The Great Oasis',
        title: 'Al Ahsa Taxi – Hofuf, Dammam & Riyadh | Saudi Taxi',
        description: 'Private Al Ahsa (Hofuf) taxi for airport transfers, oasis tours and trips to Dammam, Al Khobar and Riyadh. Fixed fares and professional drivers.',
        heroImage: '/services/luxury_tour.png',
        airport: { name: 'Al Ahsa International Airport', code: 'HOF', drive: '20–30 mins' },
        intro: [
            'Al Ahsa is one of the largest palm oases in the world and a UNESCO World Heritage site. Saudi Taxi offers private transfers in Hofuf and Al Mubarraz, airport pickups from Al Ahsa International Airport (HOF) and intercity trips to Dammam, Al Khobar and Riyadh.',
            'Visitors come to see Jabal Al Qarah, Qasr Ibrahim and the historic Al Qaisariah Souq. Our drivers can take you on a relaxed oasis tour at your own pace and wait while you explore.',
        ],
        routes: [
            { from: 'Al Ahsa Airport (HOF)', to: 'Hofuf City', time: '20–30 mins', kind: 'airport' },
            { from: 'Al Ahsa', to: 'Dammam', time: 'About 1.5–2 hours', kind: 'city' },
            { from: 'Al Ahsa', to: 'Al Khobar', time: 'About 1.5 hours', kind: 'city' },
            { from: 'Al Ahsa', to: 'Riyadh', time: 'About 3.5 hours', kind: 'city' },
            { from: 'Hofuf', to: 'Jabal Al Qarah', time: '20–30 mins', kind: 'place' },
        ],
        places: [
            { name: 'Jabal Al Qarah', note: 'Limestone caves that stay cool even in summer.' },
            { name: 'Qasr Ibrahim', note: 'Historic fort and mosque in Hofuf.' },
            { name: 'Al Qaisariah Souq', note: 'One of the oldest markets in the region.' },
            { name: 'Al Ahsa Oasis', note: 'Vast palm groves and natural springs.' },
        ],
        areas: ['Hofuf', 'Al Mubarraz', 'Al Oyun', 'Al Omran', 'Al Jafr', 'Al Qarah'],
        faqs: [
            { question: 'Can you arrange a day tour of Al Ahsa?', answer: 'Yes. A typical tour includes Jabal Al Qarah, Qasr Ibrahim, Al Qaisariah Souq and the palm groves. The driver waits at each stop and the route can be adjusted to your interests.' },
            { question: 'How long is the drive from Al Ahsa to Riyadh?', answer: 'The drive from Al Ahsa to Riyadh takes about three and a half hours on the highway.' },
            ...commonFaqs('Al Ahsa'),
        ],
        geo: { lat: '25.3830', lng: '49.5860' },
        nearby: ['dammam', 'al-khobar', 'jubail'],
    },
    {
        slug: 'alula',
        name: 'AlUla',
        region: 'Madinah Province',
        tagline: 'Hegra & Ancient Heritage',
        title: 'AlUla Taxi – Hegra Tours & Madinah Transfers | Saudi Taxi',
        description: 'Private AlUla taxi for AlUla airport (ULH) transfers, Hegra and Elephant Rock tours, and trips from Madinah. Comfortable cars and local drivers. Ask for a quote.',
        heroImage: '/services/luxury_tour.png',
        airport: { name: 'AlUla International Airport', code: 'ULH', drive: '30–45 mins' },
        intro: [
            'AlUla is home to Hegra, Saudi Arabia\'s first UNESCO World Heritage site, along with dramatic sandstone canyons and ancient oasis towns. Saudi Taxi provides private transfers from AlUla International Airport (ULH), sightseeing between AlUla\'s main sites, and long-distance trips from Madinah.',
            'Distances between AlUla\'s attractions are large and public transport is limited, so a private car with a driver is the easiest way to explore. Many pilgrims add AlUla to their trip after Madinah, and we can plan the whole journey for you.',
        ],
        routes: [
            { from: 'AlUla Airport (ULH)', to: 'AlUla Town & Resorts', time: '30–45 mins', kind: 'airport' },
            { from: 'Madinah', to: 'AlUla', time: 'About 4 hours', kind: 'city' },
            { from: 'AlUla', to: 'Tabuk', time: 'About 3.5–4 hours', kind: 'city' },
            { from: 'AlUla Town', to: 'Hegra', time: '30–40 mins', kind: 'place' },
            { from: 'AlUla Town', to: 'Elephant Rock', time: '15–20 mins', kind: 'place' },
        ],
        places: [
            { name: 'Hegra (Al Hijr)', note: 'Nabataean tombs carved into sandstone; UNESCO World Heritage site.' },
            { name: 'Elephant Rock (Jabal AlFil)', note: 'Famous natural rock formation, best at sunset.' },
            { name: 'AlUla Old Town', note: 'Mud-brick old town with restored lanes and cafés.' },
            { name: 'Dadan', note: 'Ancient capital of the Dadan and Lihyan kingdoms.' },
        ],
        areas: ['AlUla Old Town', 'Hegra', 'Dadan', 'Jabal Ikmah', 'Ashar Valley', 'Elephant Rock', 'Harrat Uwayrid'],
        faqs: [
            { question: 'Can I travel from Madinah to AlUla by taxi?', answer: 'Yes. The drive from Madinah to AlUla takes about four hours. We offer one-way transfers and multi-day trips with the driver staying in AlUla.' },
            { question: 'Do I need tickets to visit Hegra?', answer: 'Yes, Hegra and several AlUla sites require tickets booked in advance through the official AlUla experience. Your driver takes you to the meeting points on time.' },
            ...commonFaqs('AlUla'),
        ],
        geo: { lat: '26.6085', lng: '37.9232' },
        wikidata: 'Q1131853',
        nearby: ['tabuk', 'yanbu', 'hail'],
    },
    {
        slug: 'tabuk',
        name: 'Tabuk',
        region: 'Tabuk Province',
        tagline: 'North-West Saudi Arabia',
        title: 'Tabuk Taxi – Airport, Red Sea & Intercity | Saudi Taxi',
        description: 'Private Tabuk taxi for Prince Sultan Airport (TUU) transfers, trips to the Red Sea coast, AlUla and Madinah. Fixed fares and experienced drivers.',
        heroImage: '/services/intercity_jeddah_madinah.png',
        airport: { name: 'Prince Sultan bin Abdulaziz Airport', code: 'TUU', drive: '15–20 mins' },
        intro: [
            'Tabuk is the largest city in north-western Saudi Arabia and the gateway to the northern Red Sea coast, the Hisma desert and the region\'s new tourism projects. Saudi Taxi provides airport transfers from Prince Sultan bin Abdulaziz Airport (TUU), city rides and long-distance trips.',
            'Popular journeys include Tabuk to the coastal towns of Duba and Haql, and Tabuk to AlUla or Madinah. Long desert drives need a reliable car and an experienced driver, and that is exactly what we provide.',
        ],
        routes: [
            { from: 'Tabuk Airport (TUU)', to: 'Tabuk City', time: '15–20 mins', kind: 'airport' },
            { from: 'Tabuk', to: 'Duba', time: 'About 2 hours', kind: 'city' },
            { from: 'Tabuk', to: 'Haql', time: 'About 2.5 hours', kind: 'city' },
            { from: 'Tabuk', to: 'AlUla', time: 'About 3.5–4 hours', kind: 'city' },
            { from: 'Tabuk', to: 'Madinah', time: 'About 7 hours', kind: 'city' },
        ],
        places: [
            { name: 'Tabuk Castle', note: 'Historic fort in the city centre.' },
            { name: 'Hisma Desert', note: 'Red sandstone landscapes and rock formations.' },
            { name: 'Wadi Al Disah', note: 'Palm-filled canyon with towering cliffs.' },
            { name: 'Red Sea coast', note: 'Beaches and coral reefs near Duba and Haql.' },
        ],
        areas: ['Tabuk City Centre', 'Al Muruj', 'King Faisal District', 'Duba', 'Haql', 'Tayma', 'Al Bad'],
        faqs: [
            { question: 'Can you take me from Tabuk to the Red Sea coast?', answer: 'Yes. We offer transfers from Tabuk to Duba, Haql, Sharma and other coastal areas, as one-way trips or day trips with the driver waiting.' },
            { question: 'How long is the drive from Tabuk to Madinah?', answer: 'The drive from Tabuk to Madinah takes about seven hours. We include rest and prayer stops along the way.' },
            ...commonFaqs('Tabuk'),
        ],
        geo: { lat: '28.3835', lng: '36.5662' },
        nearby: ['alula', 'yanbu', 'hail'],
    },
    {
        slug: 'abha',
        name: 'Abha',
        region: 'Asir Province',
        tagline: 'Mountain City of Asir',
        title: 'Abha Taxi – Airport, Al Soudah & Khamis Mushait | Saudi Taxi',
        description: 'Private Abha taxi for Abha Airport (AHB) transfers, Al Soudah and Habala tours, Khamis Mushait and Jazan trips. Experienced mountain drivers, 24/7.',
        heroImage: '/services/family_travel.png',
        airport: { name: 'Abha International Airport', code: 'AHB', drive: '20–30 mins' },
        intro: [
            'Abha sits high in the Asir mountains and is one of Saudi Arabia\'s favourite summer destinations thanks to its cool weather and green landscapes. Saudi Taxi provides transfers from Abha International Airport (AHB), mountain sightseeing and trips to Khamis Mushait, Jazan and Najran.',
            'Mountain roads need careful, experienced drivers. Ours know the routes to Al Soudah, Habala and Rijal Almaa well and drive them safely in every season, including foggy mornings.',
        ],
        routes: [
            { from: 'Abha Airport (AHB)', to: 'Abha City', time: '20–30 mins', kind: 'airport' },
            { from: 'Abha', to: 'Khamis Mushait', time: 'About 30 mins', kind: 'city' },
            { from: 'Abha', to: 'Al Soudah', time: 'About 30–40 mins', kind: 'place' },
            { from: 'Abha', to: 'Rijal Almaa', time: 'About 1 hour', kind: 'place' },
            { from: 'Abha', to: 'Jazan', time: 'About 3 hours', kind: 'city' },
            { from: 'Abha', to: 'Najran', time: 'About 3.5 hours', kind: 'city' },
        ],
        places: [
            { name: 'Al Soudah', note: 'Highest area in the Kingdom with cable car and forest views.' },
            { name: 'Rijal Almaa', note: 'Historic stone village in the mountains.' },
            { name: 'Habala', note: 'Hanging village reached by cable car.' },
            { name: 'Abha Art Street', note: 'Cafés and galleries in the city centre.' },
        ],
        areas: ['Abha City Centre', 'Al Manhal', 'Al Soudah', 'Khamis Mushait', 'Ahad Rafidah', 'Habala', 'Al Namas'],
        faqs: [
            { question: 'What is the best time to visit Abha?', answer: 'Summer (June to September) is the most popular season because Abha stays cool while the rest of the Kingdom is hot. Spring is also lovely, with green mountains.' },
            { question: 'Can I book a full-day mountain tour from Abha?', answer: 'Yes. A full-day tour usually includes Al Soudah, Rijal Almaa and Habala, with the driver waiting at each stop.' },
            ...commonFaqs('Abha'),
        ],
        geo: { lat: '18.2164', lng: '42.5053' },
        wikidata: 'Q207766',
        nearby: ['jazan', 'najran', 'qassim'],
    },
    {
        slug: 'jazan',
        name: 'Jazan',
        region: 'Jazan Province',
        tagline: 'Red Sea South & Farasan Islands',
        title: 'Jazan Taxi – Airport, Farasan Ferry & Abha | Saudi Taxi',
        description: 'Private Jazan taxi for airport transfers, Jazan port for the Farasan Islands ferry, and trips to Abha and Khamis Mushait. Fixed fares, 24/7 drivers.',
        heroImage: '/services/family_transfer.png',
        airport: { name: 'King Abdullah bin Abdulaziz Airport', code: 'GIZ', drive: '15–25 mins' },
        intro: [
            'Jazan lies on the southern Red Sea coast and is the starting point for trips to the Farasan Islands. Saudi Taxi provides airport transfers, rides to Jazan port for the Farasan ferry, and intercity trips to Abha, Khamis Mushait and the Fayfa mountains.',
            'Whether you are visiting family, travelling on business or heading to the islands, our drivers meet you on time and help with your luggage.',
        ],
        routes: [
            { from: 'Jazan Airport (GIZ)', to: 'Jazan City', time: '15–25 mins', kind: 'airport' },
            { from: 'Jazan City', to: 'Jazan Port (Farasan ferry)', time: '10–20 mins', kind: 'place' },
            { from: 'Jazan', to: 'Abha', time: 'About 3 hours', kind: 'city' },
            { from: 'Jazan', to: 'Fayfa Mountains', time: 'About 2 hours', kind: 'place' },
        ],
        places: [
            { name: 'Farasan Islands', note: 'Coral islands reached by ferry from Jazan port.' },
            { name: 'Jazan Corniche', note: 'Seafront with parks and restaurants.' },
            { name: 'Fayfa Mountains', note: 'Terraced mountains with cool air and coffee farms.' },
            { name: 'Al Dosariyah Fort', note: 'Historic Ottoman fort overlooking the city.' },
        ],
        areas: ['Jazan City', 'Sabya', 'Abu Arish', 'Samtah', 'Baish', 'Jazan Economic City', 'Fayfa'],
        faqs: [
            { question: 'Can you drop me at the Farasan Islands ferry?', answer: 'Yes. We drop you at Jazan port for the Farasan ferry and can pick you up when you return. Ferry tickets are booked separately.' },
            { question: 'How long is the drive from Jazan to Abha?', answer: 'The drive from Jazan to Abha takes about three hours through the mountains.' },
            ...commonFaqs('Jazan'),
        ],
        geo: { lat: '16.8892', lng: '42.5511' },
        nearby: ['abha', 'najran', 'qassim'],
    },
    {
        slug: 'najran',
        name: 'Najran',
        region: 'Najran Province',
        tagline: 'Historic Southern Oasis',
        title: 'Najran Taxi – Airport, Al Ukhdood & Abha | Saudi Taxi',
        description: 'Private Najran taxi for airport transfers, Al Ukhdood and Najran Fort visits, and intercity trips to Abha and Khamis Mushait. Ask for a fixed quote.',
        heroImage: '/services/intercity_jeddah_madinah.png',
        airport: { name: 'Najran Domestic Airport', code: 'EAM', drive: '20–30 mins' },
        intro: [
            'Najran is a historic oasis city near the southern border, known for its mud-brick architecture, the Al Ukhdood archaeological site and Najran Fort. Saudi Taxi offers airport transfers, local rides and intercity trips to Abha and Khamis Mushait.',
            'Our drivers are familiar with the region\'s roads and can plan a comfortable heritage tour that includes Al Ukhdood, the fort and the traditional souq.',
        ],
        routes: [
            { from: 'Najran Airport (EAM)', to: 'Najran City', time: '20–30 mins', kind: 'airport' },
            { from: 'Najran', to: 'Al Ukhdood', time: '15–20 mins', kind: 'place' },
            { from: 'Najran', to: 'Abha', time: 'About 3.5 hours', kind: 'city' },
            { from: 'Najran', to: 'Khamis Mushait', time: 'About 3 hours', kind: 'city' },
        ],
        places: [
            { name: 'Al Ukhdood Archaeological Site', note: 'Ruins of an ancient city with rock carvings.' },
            { name: 'Najran Fort (Al Aan Palace)', note: 'Restored mud-brick palace overlooking palm groves.' },
            { name: 'Najran Valley Dam', note: 'Scenic dam and lake outside the city.' },
        ],
        areas: ['Najran City', 'Al Faisaliyah', 'Al Fahd', 'Sharurah', 'Habuna', 'Badr Al Janub'],
        faqs: [
            { question: 'Can I visit Al Ukhdood by taxi?', answer: 'Yes. Al Ukhdood is a short drive from central Najran. We can combine it with Najran Fort and the souq in one half-day tour.' },
            ...commonFaqs('Najran'),
        ],
        geo: { lat: '17.5656', lng: '44.2289' },
        nearby: ['abha', 'jazan', 'qassim'],
    },
    {
        slug: 'hail',
        name: 'Hail',
        region: 'Hail Province',
        tagline: 'Rock Art & Desert Heritage',
        title: 'Hail Taxi – Airport, Jubbah & Intercity | Saudi Taxi',
        description: 'Private Hail taxi for Hail Airport (HAS) transfers, Jubbah rock art tours, and trips to Qassim, Madinah and AlUla. Fixed fares and reliable drivers.',
        heroImage: '/services/luxury_tour.png',
        airport: { name: 'Hail International Airport', code: 'HAS', drive: '15–20 mins' },
        intro: [
            'Hail is a historic city in northern Saudi Arabia, surrounded by the Aja and Salma mountains and close to the UNESCO-listed rock art at Jubbah. Saudi Taxi provides airport transfers, local rides and long-distance trips to Qassim, Madinah and AlUla.',
            'Desert routes are long, so comfort matters. We use clean, air-conditioned vehicles and plan rest stops so your journey stays relaxed.',
        ],
        routes: [
            { from: 'Hail Airport (HAS)', to: 'Hail City', time: '15–20 mins', kind: 'airport' },
            { from: 'Hail', to: 'Jubbah', time: 'About 1.5 hours', kind: 'place' },
            { from: 'Hail', to: 'Buraydah (Qassim)', time: 'About 3 hours', kind: 'city' },
            { from: 'Hail', to: 'Madinah', time: 'About 4.5–5 hours', kind: 'city' },
            { from: 'Hail', to: 'AlUla', time: 'About 4.5 hours', kind: 'city' },
        ],
        places: [
            { name: 'Jubbah Rock Art', note: 'Ancient carvings, part of a UNESCO World Heritage site.' },
            { name: 'Qishlah Palace', note: 'Historic mud-brick palace in the city.' },
            { name: 'A\'arif Fort', note: 'Hilltop fort with views over Hail.' },
            { name: 'Aja Mountains', note: 'Rugged granite range west of the city.' },
        ],
        areas: ['Hail City Centre', 'Al Naqrah', 'Al Wasita', 'Jubbah', 'Baqaa', 'Al Ghazalah'],
        faqs: [
            { question: 'Can you take me to the Jubbah rock art?', answer: 'Yes. Jubbah is about an hour and a half from Hail. We offer half-day and full-day trips with the driver waiting while you visit.' },
            ...commonFaqs('Hail'),
        ],
        geo: { lat: '27.5114', lng: '41.7208' },
        nearby: ['qassim', 'alula', 'tabuk'],
    },
    {
        slug: 'qassim',
        name: 'Qassim',
        region: 'Qassim Province',
        tagline: 'Buraydah & Unaizah',
        title: 'Qassim Taxi – Buraydah, Unaizah & Riyadh | Saudi Taxi',
        description: 'Private Qassim taxi in Buraydah and Unaizah, airport (ELQ) transfers, and intercity trips to Riyadh, Hail and Madinah. Fixed fares, available 24/7.',
        heroImage: '/services/intercity_jeddah_madinah.png',
        airport: { name: 'Prince Naif bin Abdulaziz International Airport', code: 'ELQ', drive: '20–30 mins' },
        intro: [
            'Qassim, in the heart of Saudi Arabia, is known for its date farms and its two main cities, Buraydah and Unaizah. Saudi Taxi provides airport transfers from Prince Naif bin Abdulaziz International Airport (ELQ), rides between Buraydah and Unaizah, and trips to Riyadh, Hail and Madinah.',
            'Qassim is also a convenient stop on the road between Riyadh and Madinah. We can plan a comfortable journey with rest stops for families and pilgrims.',
        ],
        routes: [
            { from: 'Qassim Airport (ELQ)', to: 'Buraydah', time: '20–30 mins', kind: 'airport' },
            { from: 'Buraydah', to: 'Unaizah', time: 'About 30 mins', kind: 'city' },
            { from: 'Buraydah', to: 'Riyadh', time: 'About 3.5 hours', kind: 'city' },
            { from: 'Buraydah', to: 'Hail', time: 'About 3 hours', kind: 'city' },
            { from: 'Buraydah', to: 'Madinah', time: 'About 5 hours', kind: 'city' },
        ],
        places: [
            { name: 'Buraydah Date Market', note: 'One of the largest date markets in the world (seasonal).' },
            { name: 'Unaizah Heritage Village', note: 'Restored traditional houses and souq.' },
            { name: 'King Abdulaziz Park', note: 'Family park in Buraydah.' },
        ],
        areas: ['Buraydah', 'Unaizah', 'Ar Rass', 'Al Bukayriyah', 'Al Mithnab', 'Al Badai'],
        faqs: [
            { question: 'How long is the drive from Qassim to Riyadh?', answer: 'The drive from Buraydah to Riyadh takes about three and a half hours on the highway.' },
            { question: 'Can I travel from Qassim to Madinah by taxi?', answer: 'Yes. The drive from Buraydah to Madinah takes about five hours. We include prayer and rest stops.' },
            ...commonFaqs('Qassim'),
        ],
        geo: { lat: '26.3260', lng: '43.9750' },
        nearby: ['hail', 'alula', 'yanbu'],
    },
    {
        slug: 'yanbu',
        name: 'Yanbu',
        region: 'Madinah Province',
        tagline: 'Red Sea Port City',
        title: 'Yanbu Taxi – Airport, Madinah & Jeddah | Saudi Taxi',
        description: 'Private Yanbu taxi for Yanbu Airport (YNB) transfers, Red Sea beaches, and intercity trips to Madinah and Jeddah. Fixed fares and professional drivers.',
        heroImage: '/services/family_travel.png',
        airport: { name: 'Prince Abdul Mohsin bin Abdulaziz Airport', code: 'YNB', drive: '15–20 mins' },
        intro: [
            'Yanbu is a Red Sea port and industrial city, popular for diving, beaches and as a short trip from Madinah. Saudi Taxi provides transfers from Yanbu Airport (YNB), rides in Yanbu Al Bahr and Yanbu Industrial City, and trips to Madinah and Jeddah.',
            'Pilgrims often visit Yanbu for a relaxing day by the sea after their stay in Madinah. We can arrange a same-day return trip with the driver waiting for you.',
        ],
        routes: [
            { from: 'Yanbu Airport (YNB)', to: 'Yanbu City', time: '15–20 mins', kind: 'airport' },
            { from: 'Yanbu', to: 'Madinah', time: 'About 2.5 hours', kind: 'city' },
            { from: 'Yanbu', to: 'Jeddah', time: 'About 3.5 hours', kind: 'city' },
            { from: 'Yanbu', to: 'Makkah', time: 'About 4 hours', kind: 'city' },
        ],
        places: [
            { name: 'Yanbu Corniche', note: 'Seafront promenade with family parks.' },
            { name: 'Yanbu Old Town', note: 'Historic coral-stone houses near the port.' },
            { name: 'Sharm Yanbu', note: 'Popular beach and diving area.' },
        ],
        areas: ['Yanbu Al Bahr', 'Yanbu Industrial City', 'Yanbu Al Nakhal', 'Sharm Yanbu', 'Al Rais', 'Badr'],
        faqs: [
            { question: 'Can I do a day trip from Madinah to Yanbu?', answer: 'Yes. Yanbu is about two and a half hours from Madinah. We offer same-day return trips with the driver waiting while you enjoy the beach or the old town.' },
            ...commonFaqs('Yanbu'),
        ],
        geo: { lat: '24.0895', lng: '38.0618' },
        nearby: ['alula', 'tabuk', 'qassim'],
    },
];

export const getCity = (slug: string) => SAUDI_CITIES.find((c) => c.slug === slug)!;

/** Every city page on the site, for the homepage / footer "cities we cover" lists. */
export const ALL_CITY_LINKS: { name: string; href: string; region: string }[] = [
    { name: 'Makkah', href: '/makkah', region: 'Makkah Province' },
    { name: 'Madinah', href: '/madinah', region: 'Madinah Province' },
    { name: 'Jeddah', href: '/jeddah', region: 'Makkah Province' },
    { name: 'Taif', href: '/taif', region: 'Makkah Province' },
    ...SAUDI_CITIES.map((c) => ({ name: c.name, href: `/${c.slug}`, region: c.region })),
    { name: 'Riyadh to GCC', href: '/riyadh', region: 'Riyadh Province' },
];
