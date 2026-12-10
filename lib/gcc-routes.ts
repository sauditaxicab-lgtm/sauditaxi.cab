// Riyadh <-> GCC cross-border taxi routes.
// Distances and drive times are approximate road figures from central Riyadh
// and exclude border waiting time, which varies by day and season.

export type CountryKey = 'uae' | 'qatar' | 'bahrain' | 'kuwait' | 'oman';

export interface RouteLeg {
    title: string;
    description: string;
}

export interface GccCountry {
    key: CountryKey;
    name: string;
    borderCrossing: string;
    borderNote: string;
    highway: string;
    legs: RouteLeg[];
    restStops: string[];
}

export interface GccPlace {
    slug: string;
    name: string;
    country: CountryKey;
    type: 'city' | 'airport';
    /** IATA code for airports */
    code?: string;
    /** Official airport name */
    fullName?: string;
    distanceKm: number;
    duration: string;
    about: string;
    areas: string[];
}

export const GCC_COUNTRIES: Record<CountryKey, GccCountry> = {
    uae: {
        key: 'uae',
        name: 'UAE',
        borderCrossing: 'Al Batha (Saudi) – Al Ghuwaifat (UAE)',
        borderNote: 'Al Batha / Al Ghuwaifat is the only land crossing between Saudi Arabia and the UAE and handles heavy truck traffic, so we plan departure times to avoid the busiest windows.',
        highway: 'Highway 10 via Haradh, then Highway 95 to Al Batha and the E11 (Sheikh Zayed Road) inside the UAE',
        legs: [
            { title: 'Riyadh to Haradh', description: 'Leave Riyadh on Highway 10 heading south-east through Al Kharj towards Haradh, the first long stretch of the journey.' },
            { title: 'Haradh to Al Batha Border', description: 'Continue on Highway 95 through the eastern desert to the Al Batha border post for Saudi exit formalities.' },
            { title: 'Al Ghuwaifat UAE Entry', description: 'Complete UAE entry at Al Ghuwaifat. Your driver handles vehicle paperwork and guides you through passport control.' },
            { title: 'E11 Coastal Highway', description: 'Drive along the E11 past Ruwais and Madinat Zayed to Abu Dhabi, then onwards to Dubai and the Northern Emirates.' },
        ],
        restStops: ['Al Kharj', 'Haradh', 'Al Batha', 'Ruwais'],
    },
    qatar: {
        key: 'qatar',
        name: 'Qatar',
        borderCrossing: 'Salwa (Saudi) – Abu Samra (Qatar)',
        borderNote: 'Salwa / Abu Samra is the single land border between Saudi Arabia and Qatar. Crossing is usually smooth outside public holidays and major event periods.',
        highway: 'Highway 10 via Al Kharj and Al Hofuf, then the Salwa road to Abu Samra and Salwa Road into Doha',
        legs: [
            { title: 'Riyadh to Al Hofuf', description: 'Head east from Riyadh towards Al Hofuf in Al Ahsa, the largest oasis in the region and a good rest stop.' },
            { title: 'Al Hofuf to Salwa Border', description: 'Take the Salwa road south-east to the Saudi border post at Salwa for exit formalities.' },
            { title: 'Abu Samra Qatar Entry', description: 'Complete Qatar entry at Abu Samra. Your driver handles vehicle documents and insurance at the border.' },
            { title: 'Salwa Road to Your Destination', description: 'Follow Salwa Road north into Doha, with direct links to Al Rayyan, Al Wakrah, Lusail and the north.' },
        ],
        restStops: ['Al Kharj', 'Al Hofuf', 'Salwa'],
    },
    bahrain: {
        key: 'bahrain',
        name: 'Bahrain',
        borderCrossing: 'King Fahd Causeway',
        borderNote: 'The King Fahd Causeway is a 25 km bridge with Saudi and Bahraini immigration on a shared island in the middle. Thursday evenings and weekends are the busiest times.',
        highway: 'Highway 40 (Riyadh–Dammam Expressway) to Al Khobar, then the King Fahd Causeway into Bahrain',
        legs: [
            { title: 'Riyadh to Dammam / Al Khobar', description: 'Travel east on the Riyadh–Dammam Expressway (Highway 40), one of the best-maintained highways in the Kingdom.' },
            { title: 'King Fahd Causeway', description: 'Drive onto the 25 km King Fahd Causeway, with views across the Gulf of Bahrain.' },
            { title: 'Mid-Causeway Immigration', description: 'Saudi exit and Bahrain entry are completed on the causeway island. Your driver handles the vehicle paperwork.' },
            { title: 'Into Bahrain', description: 'Continue on the causeway highway into Bahrain, with quick links to Manama, Muharraq, Riffa and the rest of the island.' },
        ],
        restStops: ['Al Hofuf junction', 'Dammam', 'Al Khobar'],
    },
    kuwait: {
        key: 'kuwait',
        name: 'Kuwait',
        borderCrossing: 'Al Ruq\'i (Saudi) – Al Salmi (Kuwait), or Al Khafji – Al Nuwaiseeb',
        borderNote: 'Kuwait can be reached through the inland Al Ruq\'i / Al Salmi crossing or the coastal Al Khafji / Al Nuwaiseeb crossing. We pick the best one for your drop-off area and the current traffic.',
        highway: 'Highway 85 north towards Hafar Al Batin and the Al Ruq\'i border, or the coastal route via Jubail and Al Khafji',
        legs: [
            { title: 'Riyadh Northbound', description: 'Leave Riyadh heading north on Highway 85 or east towards the Gulf coast, depending on the chosen border crossing.' },
            { title: 'Saudi Border Exit', description: 'Complete Saudi exit formalities at Al Ruq\'i or Al Khafji. Your driver keeps all vehicle documents ready.' },
            { title: 'Kuwait Entry', description: 'Complete Kuwait entry at Al Salmi or Al Nuwaiseeb, then join the Kuwaiti highway network.' },
            { title: 'To Your Drop-Off', description: 'Drive on into Kuwait City, Jahra, Ahmadi or any address across the country.' },
        ],
        restStops: ['Al Majma\'ah', 'Hafar Al Batin', 'Jubail', 'Al Khafji'],
    },
    oman: {
        key: 'oman',
        name: 'Oman',
        borderCrossing: 'Empty Quarter crossing (Saudi–Oman) or via the UAE (Hili / Al Buraimi)',
        borderNote: 'Oman can be reached on the direct Empty Quarter road to Ibri, or through the UAE via Al Ain and the Hili / Al Buraimi border. Travelling through the UAE requires valid UAE entry for every passenger.',
        highway: 'The direct Empty Quarter highway to Ibri, or Highway 10 to the UAE and on through Al Ain to Oman',
        legs: [
            { title: 'Riyadh to the Eastern Province', description: 'Head south-east from Riyadh through Al Kharj and Haradh towards the Empty Quarter or the UAE border.' },
            { title: 'Border Crossing', description: 'Cross into Oman on the direct Empty Quarter road, or enter the UAE at Al Ghuwaifat and continue to Al Ain.' },
            { title: 'Oman Entry', description: 'Complete Oman entry formalities. Your driver handles the vehicle permits and insurance.' },
            { title: 'To Your Drop-Off', description: 'Continue on Oman\'s highway network to Al Buraimi, Sohar, Muscat or any address in the Sultanate.' },
        ],
        restStops: ['Al Kharj', 'Haradh', 'Ibri / Al Ain'],
    },
};

export const GCC_PLACES: GccPlace[] = [
    // ---------------- UAE ----------------
    {
        slug: 'dubai', name: 'Dubai', country: 'uae', type: 'city', distanceKm: 990, duration: '10 – 11 hours',
        about: 'Dubai is the GCC\'s busiest business and leisure hub. We drop off at any hotel, residence or office across the city, from Downtown to Dubai Marina.',
        areas: ['Downtown Dubai', 'Dubai Marina', 'Business Bay', 'Deira', 'Bur Dubai', 'JBR', 'Palm Jumeirah', 'Al Barsha'],
    },
    {
        slug: 'abu-dhabi', name: 'Abu Dhabi', country: 'uae', type: 'city', distanceKm: 860, duration: '9 – 10 hours',
        about: 'Abu Dhabi is the first major UAE city on the route from Riyadh, making it the quickest Emirates drop-off for business travellers and families.',
        areas: ['Corniche', 'Sheikh Zayed Grand Mosque', 'Yas Island', 'Saadiyat Island', 'Al Reem Island', 'Khalifa City', 'Mussafah', 'Al Maryah Island'],
    },
    {
        slug: 'sharjah', name: 'Sharjah', country: 'uae', type: 'city', distanceKm: 1020, duration: '10.5 – 11.5 hours',
        about: 'Sharjah sits just beyond Dubai and is home to many families and students. We cover every residential area and the university district.',
        areas: ['Al Majaz', 'Al Nahda', 'Al Khan', 'Muwaileh', 'University City', 'Al Taawun', 'Al Qasimia'],
    },
    {
        slug: 'ajman', name: 'Ajman', country: 'uae', type: 'city', distanceKm: 1035, duration: '10.5 – 11.5 hours',
        about: 'Ajman is the smallest emirate and a short hop past Sharjah. Our drivers know the corniche hotels and residential towers well.',
        areas: ['Ajman Corniche', 'Al Nuaimiya', 'Al Rashidiya', 'Al Jurf', 'Ajman Free Zone', 'Al Rawda'],
    },
    {
        slug: 'umm-al-quwain', name: 'Umm Al Quwain', country: 'uae', type: 'city', distanceKm: 1060, duration: '11 – 12 hours',
        about: 'Umm Al Quwain is a quiet coastal emirate between Ajman and Ras Al Khaimah, popular for its lagoon resorts and calm pace.',
        areas: ['UAQ Old Town', 'Al Salamah', 'Al Raas', 'UAQ Marina', 'Al Ramlah'],
    },
    {
        slug: 'ras-al-khaimah', name: 'Ras Al Khaimah', country: 'uae', type: 'city', distanceKm: 1100, duration: '11 – 12 hours',
        about: 'Ras Al Khaimah is the northernmost emirate, known for Jebel Jais and beach resorts on Al Marjan Island.',
        areas: ['Al Marjan Island', 'Al Hamra Village', 'Al Nakheel', 'Jebel Jais', 'Mina Al Arab', 'Al Dhait'],
    },
    {
        slug: 'fujairah', name: 'Fujairah', country: 'uae', type: 'city', distanceKm: 1130, duration: '11.5 – 12.5 hours',
        about: 'Fujairah is on the UAE\'s east coast, facing the Gulf of Oman, with mountain scenery and beach resorts in Al Aqah and Dibba.',
        areas: ['Fujairah City', 'Fujairah Corniche', 'Al Aqah', 'Dibba Al Fujairah', 'Kalba', 'Khor Fakkan'],
    },
    {
        slug: 'al-ain', name: 'Al Ain', country: 'uae', type: 'city', distanceKm: 920, duration: '9.5 – 10.5 hours',
        about: 'Al Ain is the UAE\'s Garden City on the Oman border, known for its oasis, Jebel Hafeet and the UAE University campus.',
        areas: ['Al Ain Oasis', 'Jebel Hafeet', 'Al Jimi', 'Al Muwaiji', 'UAE University', 'Al Ain Zoo'],
    },

    // ---------------- Qatar ----------------
    {
        slug: 'doha', name: 'Doha', country: 'qatar', type: 'city', distanceKm: 580, duration: '6 – 7 hours',
        about: 'Doha is Qatar\'s capital and its main business and tourism centre. We drop off at any hotel, residence or venue across the city.',
        areas: ['West Bay', 'The Pearl', 'Souq Waqif', 'Msheireb', 'Katara', 'Al Sadd', 'Old Airport Area', 'Al Dafna'],
    },
    {
        slug: 'al-rayyan', name: 'Al Rayyan', country: 'qatar', type: 'city', distanceKm: 570, duration: '6 – 7 hours',
        about: 'Al Rayyan lies on Doha\'s western edge and is home to Education City, the Aspire Zone and many family compounds.',
        areas: ['Education City', 'Aspire Zone', 'Al Gharrafa', 'Muaither', 'Ain Khaled', 'Al Waab'],
    },
    {
        slug: 'al-wakrah', name: 'Al Wakrah', country: 'qatar', type: 'city', distanceKm: 565, duration: '6 – 7 hours',
        about: 'Al Wakrah is a coastal city just south of Doha, with a restored souq and beach, and easy access to Hamad International Airport.',
        areas: ['Al Wakrah Souq', 'Al Wakrah Beach', 'Al Wukair', 'Barwa City', 'Al Janoub Stadium'],
    },
    {
        slug: 'lusail', name: 'Lusail', country: 'qatar', type: 'city', distanceKm: 600, duration: '6.5 – 7.5 hours',
        about: 'Lusail is Qatar\'s new planned city north of Doha, with marina towers, Lusail Boulevard and the Lusail Stadium.',
        areas: ['Lusail Marina', 'Lusail Boulevard', 'Fox Hills', 'Place Vendôme', 'Qetaifan Island', 'Lusail Stadium'],
    },
    {
        slug: 'al-khor', name: 'Al Khor', country: 'qatar', type: 'city', distanceKm: 640, duration: '7 – 8 hours',
        about: 'Al Khor is on Qatar\'s north-east coast and serves the Ras Laffan industrial area and the Al Bayt Stadium district.',
        areas: ['Al Khor Corniche', 'Al Bayt Stadium', 'Al Thakhira', 'Ras Laffan', 'Simaisma'],
    },
    {
        slug: 'mesaieed', name: 'Mesaieed', country: 'qatar', type: 'city', distanceKm: 560, duration: '6 – 7 hours',
        about: 'Mesaieed is Qatar\'s southern industrial city and port, and the gateway to the Sealine beach and the Inland Sea dunes.',
        areas: ['Mesaieed Industrial City', 'Sealine Beach', 'Mesaieed Port', 'Khor Al Udeid'],
    },
    {
        slug: 'umm-salal', name: 'Umm Salal', country: 'qatar', type: 'city', distanceKm: 595, duration: '6.5 – 7.5 hours',
        about: 'Umm Salal is a fast-growing residential area north of Doha, convenient for families living outside the city centre.',
        areas: ['Umm Salal Mohammed', 'Umm Salal Ali', 'Al Kharaitiyat', 'Izghawa'],
    },
    {
        slug: 'dukhan', name: 'Dukhan', country: 'qatar', type: 'city', distanceKm: 620, duration: '6.5 – 7.5 hours',
        about: 'Dukhan is on Qatar\'s west coast and is the centre of the country\'s onshore oil and gas operations.',
        areas: ['Dukhan Township', 'Dukhan Beach', 'Zekreet', 'Al Jemailiya'],
    },
    {
        slug: 'al-shamal', name: 'Al Shamal', country: 'qatar', type: 'city', distanceKm: 680, duration: '7.5 – 8.5 hours',
        about: 'Al Shamal, also called Madinat ash Shamal, is Qatar\'s northernmost town, near the Al Zubarah UNESCO site.',
        areas: ['Madinat ash Shamal', 'Al Zubarah Fort', 'Al Ruwais', 'Fuwairit'],
    },

    // ---------------- Bahrain ----------------
    {
        slug: 'manama', name: 'Manama', country: 'bahrain', type: 'city', distanceKm: 480, duration: '5 – 6 hours',
        about: 'Manama is Bahrain\'s capital and the most popular weekend destination for travellers from Riyadh. We drop off at any hotel, mall or residence.',
        areas: ['Seef', 'Juffair', 'Adliya', 'Bahrain Bay', 'Diplomatic Area', 'Bab Al Bahrain', 'Bahrain World Trade Center'],
    },
    {
        slug: 'muharraq', name: 'Muharraq', country: 'bahrain', type: 'city', distanceKm: 490, duration: '5 – 6 hours',
        about: 'Muharraq is Bahrain\'s historic former capital and home to the Pearling Path heritage trail and Bahrain International Airport.',
        areas: ['Muharraq Souq', 'Pearling Path', 'Amwaj Islands', 'Busaiteen', 'Diyar Al Muharraq', 'Arad'],
    },
    {
        slug: 'riffa', name: 'Riffa', country: 'bahrain', type: 'city', distanceKm: 475, duration: '5 – 6 hours',
        about: 'Riffa is Bahrain\'s second-largest city, with the Royal Golf Club and large residential neighbourhoods.',
        areas: ['East Riffa', 'West Riffa', 'Riffa Views', 'Royal Golf Club', 'Riffa Fort'],
    },
    {
        slug: 'isa-town', name: 'Isa Town', country: 'bahrain', type: 'city', distanceKm: 470, duration: '5 – 6 hours',
        about: 'Isa Town is a central Bahraini city known for its traditional market, universities and residential blocks.',
        areas: ['Isa Town Market', 'University of Bahrain area', 'Isa Town Sports City', 'Jidhafs'],
    },
    {
        slug: 'hamad-town', name: 'Hamad Town', country: 'bahrain', type: 'city', distanceKm: 465, duration: '5 – 6 hours',
        about: 'Hamad Town is one of the closest Bahraini cities to the King Fahd Causeway, making it one of the quickest drop-offs from Riyadh.',
        areas: ['Hamad Town Roundabouts', 'Dar Kulaib', 'Buri', 'Aali'],
    },
    {
        slug: 'sitra', name: 'Sitra', country: 'bahrain', type: 'city', distanceKm: 480, duration: '5 – 6 hours',
        about: 'Sitra is an island on Bahrain\'s east coast that hosts major industrial sites and residential villages.',
        areas: ['Sitra Industrial Area', 'Sitra Mall', 'Nuwaidrat', 'Ma\'ameer'],
    },
    {
        slug: 'budaiya', name: 'Budaiya', country: 'bahrain', type: 'city', distanceKm: 470, duration: '5 – 6 hours',
        about: 'Budaiya is a leafy residential area on Bahrain\'s north-west coast, popular with expatriate families and farm stays.',
        areas: ['Budaiya Highway', 'Saar', 'Janabiya', 'Diraz', 'Barbar'],
    },

    // ---------------- Kuwait ----------------
    {
        slug: 'kuwait-city', name: 'Kuwait City', country: 'kuwait', type: 'city', distanceKm: 690, duration: '7 – 8 hours',
        about: 'Kuwait City is the capital and commercial heart of Kuwait. We drop off at hotels, offices and residences across every governorate.',
        areas: ['Sharq', 'Kuwait Towers', 'Souq Al Mubarakiya', 'Dasman', 'Bneid Al Gar', 'Shuwaikh', 'Mirqab'],
    },
    {
        slug: 'jahra', name: 'Jahra', country: 'kuwait', type: 'city', distanceKm: 660, duration: '6.5 – 7.5 hours',
        about: 'Jahra is the first major Kuwaiti city after the Al Salmi border, making it the quickest Kuwait drop-off from Riyadh.',
        areas: ['Jahra City', 'Saad Al Abdullah', 'Al Naeem', 'Al Qasr', 'Al Oyoun', 'Amghara'],
    },
    {
        slug: 'farwaniya', name: 'Farwaniya', country: 'kuwait', type: 'city', distanceKm: 685, duration: '7 – 8 hours',
        about: 'Farwaniya is Kuwait\'s most populated governorate, right next to Kuwait International Airport.',
        areas: ['Farwaniya', 'Khaitan', 'Jleeb Al Shuyoukh', 'Ardiya', 'Abdullah Al Mubarak', 'Al Rai'],
    },
    {
        slug: 'hawalli', name: 'Hawalli', country: 'kuwait', type: 'city', distanceKm: 700, duration: '7 – 8 hours',
        about: 'Hawalli is a busy residential and shopping district between Kuwait City and Salmiya.',
        areas: ['Hawalli', 'Jabriya', 'Rumaithiya', 'Bayan', 'Mishref', 'Surra'],
    },
    {
        slug: 'salmiya', name: 'Salmiya', country: 'kuwait', type: 'city', distanceKm: 705, duration: '7 – 8 hours',
        about: 'Salmiya is Kuwait\'s seafront shopping and dining district, home to the Marina Mall and the Arabian Gulf Street corniche.',
        areas: ['Marina Mall', 'Arabian Gulf Street', 'Al Bida\'a', 'Salem Al Mubarak Street', 'Scientific Center'],
    },
    {
        slug: 'ahmadi', name: 'Ahmadi', country: 'kuwait', type: 'city', distanceKm: 720, duration: '7.5 – 8.5 hours',
        about: 'Ahmadi is the centre of Kuwait\'s oil industry in the south of the country, with company housing and industrial areas.',
        areas: ['Ahmadi Town', 'Mangaf', 'Abu Halifa', 'Mahboula', 'Sabahiya', 'Egaila'],
    },
    {
        slug: 'fahaheel', name: 'Fahaheel', country: 'kuwait', type: 'city', distanceKm: 725, duration: '7.5 – 8.5 hours',
        about: 'Fahaheel is a coastal town in southern Kuwait with a busy commercial centre and the Al Kout Mall waterfront.',
        areas: ['Fahaheel', 'Al Kout Mall', 'Mangaf', 'Fintas', 'Abu Halifa'],
    },
    {
        slug: 'mubarak-al-kabeer', name: 'Mubarak Al-Kabeer', country: 'kuwait', type: 'city', distanceKm: 715, duration: '7.5 – 8.5 hours',
        about: 'Mubarak Al-Kabeer is a residential governorate in south-east Kuwait, made up of family neighbourhoods and coastal suburbs.',
        areas: ['Sabah Al Salem', 'Al Qurain', 'Al Adan', 'Al Qusour', 'Messila', 'Abu Fatira'],
    },

    // ---------------- Oman ----------------
    {
        slug: 'muscat', name: 'Muscat', country: 'oman', type: 'city', distanceKm: 1400, duration: '14 – 16 hours',
        about: 'Muscat is Oman\'s capital on the Gulf of Oman. This is one of our longest GCC journeys, and we recommend an overnight stop or a two-driver booking.',
        areas: ['Muttrah', 'Al Qurum', 'Ruwi', 'Al Khuwair', 'Madinat Sultan Qaboos', 'The Wave (Al Mouj)', 'Seeb'],
    },
    {
        slug: 'sohar', name: 'Sohar', country: 'oman', type: 'city', distanceKm: 1080, duration: '11 – 13 hours',
        about: 'Sohar is Oman\'s main industrial port city on the Batinah coast, a common destination for business travel.',
        areas: ['Sohar Port', 'Sohar Corniche', 'Sohar Industrial Estate', 'Falaj Al Qabail', 'Liwa'],
    },
    {
        slug: 'al-buraimi', name: 'Al Buraimi', country: 'oman', type: 'city', distanceKm: 930, duration: '10 – 11 hours',
        about: 'Al Buraimi sits on the Oman–UAE border next to Al Ain and is the closest Omani city to Riyadh on the UAE route.',
        areas: ['Buraimi Souq', 'Al Khandaq Fort', 'Mahdah', 'Hili Border Area'],
    },

    // ---------------- Airports ----------------
    {
        slug: 'dubai-airport', name: 'Dubai Airport', fullName: 'Dubai International Airport', code: 'DXB', country: 'uae', type: 'airport', distanceKm: 1000, duration: '10 – 11 hours',
        about: 'Dubai International (DXB) is one of the world\'s busiest airports. We serve Terminals 1, 2 and 3, including Emirates departures and arrivals.',
        areas: ['Terminal 1', 'Terminal 2', 'Terminal 3 (Emirates)', 'Al Garhoud', 'Deira'],
    },
    {
        slug: 'al-maktoum-airport', name: 'Al Maktoum Airport', fullName: 'Al Maktoum International Airport (Dubai World Central)', code: 'DWC', country: 'uae', type: 'airport', distanceKm: 960, duration: '9.5 – 10.5 hours',
        about: 'Al Maktoum International (DWC) at Dubai World Central is on the Abu Dhabi side of Dubai, so it is reached slightly faster than DXB from Riyadh.',
        areas: ['Passenger Terminal', 'Dubai South', 'Expo City', 'Jebel Ali'],
    },
    {
        slug: 'abu-dhabi-airport', name: 'Abu Dhabi Airport', fullName: 'Zayed International Airport', code: 'AUH', country: 'uae', type: 'airport', distanceKm: 870, duration: '9 – 10 hours',
        about: 'Zayed International Airport (AUH) is the home of Etihad Airways and the closest major UAE airport to Riyadh by road.',
        areas: ['Terminal A', 'Khalifa City', 'Yas Island', 'Al Shamkha'],
    },
    {
        slug: 'sharjah-airport', name: 'Sharjah Airport', fullName: 'Sharjah International Airport', code: 'SHJ', country: 'uae', type: 'airport', distanceKm: 1030, duration: '10.5 – 11.5 hours',
        about: 'Sharjah International (SHJ) is the base of Air Arabia and a popular choice for budget flights to South Asia, Africa and Europe.',
        areas: ['Passenger Terminal', 'Al Ruqa', 'Muwaileh', 'University City'],
    },
    {
        slug: 'ras-al-khaimah-airport', name: 'Ras Al Khaimah Airport', fullName: 'Ras Al Khaimah International Airport', code: 'RKT', country: 'uae', type: 'airport', distanceKm: 1110, duration: '11 – 12 hours',
        about: 'Ras Al Khaimah International (RKT) is a quieter airport serving the northern emirates and resort traffic.',
        areas: ['Passenger Terminal', 'Al Hamra', 'Al Marjan Island'],
    },
    {
        slug: 'doha-airport', name: 'Doha Airport', fullName: 'Hamad International Airport', code: 'DOH', country: 'qatar', type: 'airport', distanceKm: 575, duration: '6 – 7 hours',
        about: 'Hamad International (DOH) is the hub of Qatar Airways. Many travellers drive from Riyadh to catch Qatar Airways long-haul connections.',
        areas: ['Departures Hall', 'Arrivals Hall', 'Al Matar Al Qadeem', 'Ras Bu Abboud'],
    },
    {
        slug: 'bahrain-airport', name: 'Bahrain Airport', fullName: 'Bahrain International Airport', code: 'BAH', country: 'bahrain', type: 'airport', distanceKm: 495, duration: '5 – 6 hours',
        about: 'Bahrain International (BAH) on Muharraq island is the home of Gulf Air and the closest GCC hub airport to Riyadh by road.',
        areas: ['Passenger Terminal', 'Muharraq', 'Arad', 'Amwaj Islands'],
    },
    {
        slug: 'kuwait-airport', name: 'Kuwait Airport', fullName: 'Kuwait International Airport', code: 'KWI', country: 'kuwait', type: 'airport', distanceKm: 680, duration: '7 – 8 hours',
        about: 'Kuwait International (KWI) is the home of Kuwait Airways and Jazeera Airways. We serve both the main terminal and Terminal 4 / T5.',
        areas: ['Terminal 1', 'Terminal 4', 'Terminal 5', 'Jazeera Terminal', 'Farwaniya'],
    },
    {
        slug: 'muscat-airport', name: 'Muscat Airport', fullName: 'Muscat International Airport', code: 'MCT', country: 'oman', type: 'airport', distanceKm: 1380, duration: '14 – 16 hours',
        about: 'Muscat International (MCT) is the home of Oman Air. Because of the distance, we recommend a two-driver booking or an overnight stop.',
        areas: ['Passenger Terminal', 'Seeb', 'Al Mawaleh', 'Al Khoudh'],
    },
];

export type Direction = 'from-riyadh' | 'to-riyadh';

export interface GccRoute {
    slug: string;
    place: GccPlace;
    direction: Direction;
}

export const placeLabel = (place: GccPlace) =>
    place.type === 'airport' ? `${place.name} (${place.code})` : place.name;

export const routeSlug = (place: GccPlace, direction: Direction) =>
    direction === 'from-riyadh' ? `riyadh-to-${place.slug}-taxi` : `${place.slug}-to-riyadh-taxi`;

export const routeHref = (place: GccPlace, direction: Direction) => `/${routeSlug(place, direction)}`;

export const GCC_ROUTES: GccRoute[] = GCC_PLACES.flatMap((place) => [
    { slug: routeSlug(place, 'from-riyadh'), place, direction: 'from-riyadh' as const },
    { slug: routeSlug(place, 'to-riyadh'), place, direction: 'to-riyadh' as const },
]);

export const getGccRoute = (slug: string) => GCC_ROUTES.find((r) => r.slug === slug);

export const COUNTRY_ORDER: CountryKey[] = ['uae', 'qatar', 'bahrain', 'kuwait', 'oman'];
