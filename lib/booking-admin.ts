import { BUSINESS_CONFIG } from '@/lib/constants';

// ---------------------------------------------------------------- types

export interface TripLeg { pickup: string; destination: string; date: string; time: string }
export interface VehicleOption { vehicle: string; price: number }
export interface ActivityEntry { at: string; text: string }

export interface AdminBooking {
    id: string;
    created_at: string;
    updated_at?: string | null;
    status: string | null;
    booking_type: string | null;
    name: string | null;
    phone: string | null;
    email: string | null;
    cc_emails: string | null;
    pickup_location: string | null;
    destination: string | null;
    legs: TripLeg[] | null;
    stops: string[] | null;
    distance_km: string | null;
    duration: string | null;
    date: string | null;
    time: string | null;
    trip_type: string | null;
    end_date: string | null;
    flight_number: string | null;
    service_type: string | null;
    round_trip: boolean | null;
    return_date: string | null;
    return_time: string | null;
    vehicle: string | null;
    vehicle_options: VehicleOption[] | null;
    quote_total: number | null;
    currency: string | null;
    add_vat: boolean | null;
    deposit_paid: number | null;
    passengers: string | null;
    luggage: string | null;
    nationality: string | null;
    payment_status: string | null;
    payment_method: string | null;
    trip_cost: number | null;
    driver_name: string | null;
    driver_phone: string | null;
    vehicle_plate: string | null;
    actual_vehicle: string | null;
    driver_arrived: string | null;
    trip_started: string | null;
    trip_completed: string | null;
    tags: string | null;
    notes: string | null;
    admin_notes: string | null;
    activity: ActivityEntry[] | null;
    quote_response: string | null;
    token: string | null;
    driver_token: string | null;
    /** Numbered invoice this booking is billed on (supabase/invoices.sql). */
    invoice_id?: string | null;
}

export interface Driver { id: string; name: string; phone: string | null; vehicle: string | null; plate: string | null; active: boolean }

/** Fields the admin edit form may change. */
export const EDITABLE_FIELDS = [
    'status', 'booking_type', 'name', 'phone', 'email', 'cc_emails',
    'pickup_location', 'destination', 'legs', 'stops', 'distance_km', 'duration', 'date', 'time',
    'trip_type', 'end_date', 'flight_number', 'round_trip', 'return_date', 'return_time',
    'vehicle', 'vehicle_options', 'quote_total', 'currency', 'add_vat', 'deposit_paid',
    'passengers', 'luggage', 'nationality', 'payment_status', 'payment_method', 'trip_cost',
    'driver_name', 'driver_phone', 'vehicle_plate', 'actual_vehicle', 'driver_arrived', 'trip_started',
    'trip_completed', 'tags', 'notes', 'admin_notes',
] as const satisfies readonly (keyof AdminBooking)[];

export type BookingPatch = Partial<Pick<AdminBooking, (typeof EDITABLE_FIELDS)[number]>>;

// ---------------------------------------------------------------- options

export const BOOKING_STATUSES = [
    { value: 'pending', label: 'Pending', cls: 'bg-yellow-100 text-yellow-800' },
    { value: 'quoted', label: 'Quoted', cls: 'bg-blue-100 text-blue-800' },
    { value: 'accepted', label: 'Quote Accepted', cls: 'bg-indigo-100 text-indigo-800' },
    { value: 'confirmed', label: 'Confirmed', cls: 'bg-green-100 text-green-800' },
    { value: 'in_progress', label: 'In Progress', cls: 'bg-purple-100 text-purple-800' },
    { value: 'completed', label: 'Completed', cls: 'bg-gray-200 text-gray-800' },
    { value: 'cancelled', label: 'Cancelled', cls: 'bg-red-100 text-red-800' },
] as const;

export const statusInfo = (s?: string | null) =>
    BOOKING_STATUSES.find((x) => x.value === (s || 'pending')) || BOOKING_STATUSES[0];

export const TRIP_TYPES = [
    { value: 'point_to_point', label: 'Point to Point' },
    { value: 'airport', label: 'Airport Transfer' },
    { value: 'hourly', label: 'Hourly / At Disposal' },
    { value: 'multi_day', label: 'Multi-day Tour' },
    { value: 'ziyarat', label: 'Ziyarat Tour' },
    { value: 'cross_border', label: 'Cross-border (GCC)' },
];
export const tripTypeLabel = (v?: string | null) => TRIP_TYPES.find((t) => t.value === v)?.label || 'Point to Point';

export const VEHICLE_TYPES = [
    'Sedan (Toyota Camry / Hyundai Sonata)', 'Economy Sedan', 'Luxury Sedan', 'Mid-size SUV',
    'SUV (GMC Yukon / Chevrolet Tahoe)', 'Luxury SUV', 'Family Van (Hyundai Staria / H1)', 'Minibus (Toyota HiAce)',
    'Coaster (Toyota Coaster)', 'Luxurious Bus',
    'BMW 7 Series', 'Cadillac Escalade', 'Chevrolet Malibu', 'Chevrolet Suburban', 'Chevrolet Tahoe', 'Ford Taurus',
    'Genesis G80', 'GMC Yukon', 'GMC Yukon XL', 'Hyundai Accent', 'Hyundai Elantra', 'Hyundai H1 Starex', 'Hyundai Palisade',
    'Hyundai Santa Fe', 'Hyundai Sonata', 'Hyundai Staria', 'Kia Carnival', 'Kia K5', 'Kia Pegas', 'Kia Sorento',
    'Lexus ES', 'Lexus LX', 'Mercedes E-Class', 'Mercedes S-Class', 'Mercedes Sprinter', 'Mercedes V-Class', 'Mercedes Vito',
    'Nissan Altima', 'Nissan Patrol', 'Nissan Sunny', 'Toyota Camry', 'Toyota Coaster', 'Toyota Corolla', 'Toyota Fortuner',
    'Toyota HiAce', 'Toyota Innova', 'Toyota Land Cruiser', 'Toyota Prado', 'Toyota RAV4', 'Toyota Veloz', 'Toyota Yaris',
];

export const CURRENCIES = ['SAR', 'USD', 'AED', 'QAR', 'KWD', 'OMR', 'BHD', 'GBP', 'EUR'];
export const PAYMENT_STATUSES = ['unpaid', 'partial', 'paid', 'refunded'];
export const PAYMENT_METHODS = ['Cash to Driver', 'Credit Card', 'Bank Transfer', 'Online Payment', 'Complimentary'];
export const VAT_RATE = 15;

export const ZIYARAT_SITES: Record<string, string[]> = {
    Makkah: ['Jabal al-Nour (Hira Cave)', 'Jabal Thawr', "Jannat al-Mu'alla", 'Masjid al-Jinn', 'Mina', 'Muzdalifah', 'Arafat (Jabal al-Rahmah)', 'Masjid Aisha (Taneem)', "Ji'ranah"],
    Madinah: ['Masjid Quba', 'Masjid al-Qiblatayn', 'Mount Uhud & Martyrs', 'Seven Mosques (Khandaq)', 'Jannat al-Baqi', 'Masjid al-Ghamama', 'Dates Market', 'Wadi al-Jinn'],
    Taif: ['Al Hada Cable Car', 'Shafa Mountains', 'Rose Farms', 'Masjid Abdullah ibn Abbas', 'Shubra Palace'],
};

// ---------------------------------------------------------------- money

export const round2 = (n: unknown) => Math.round((Number(n) || 0) * 100) / 100;

export const formatMoney = (amount: unknown, currency = 'SAR') =>
    `${currency} ${round2(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function bookingTotals(b: Pick<AdminBooking, 'quote_total' | 'add_vat' | 'deposit_paid' | 'trip_cost'>) {
    const base = round2(b.quote_total);
    const vat = b.add_vat ? round2(base * VAT_RATE / 100) : 0;
    const total = round2(base + vat);
    const deposit = round2(b.deposit_paid);
    const balance = round2(Math.max(total - deposit, 0));
    const cost = b.trip_cost == null || (b.trip_cost as unknown) === '' ? null : round2(b.trip_cost);
    const profit = cost == null ? null : round2(base - cost);
    const margin = cost == null || base === 0 ? null : Math.round((profit! / base) * 100);
    return { base, vat, total, deposit, balance, cost, profit, margin, hasPrice: base > 0 };
}

// ---------------------------------------------------------------- refs, links

export const bookingRef = (b: Pick<AdminBooking, 'id'>) => `ST-${String(b.id).replace(/-/g, '').slice(0, 8).toUpperCase()}`;

export type DocKind = 'quotation' | 'invoice' | 'receipt';
export const docUrl = (b: Pick<AdminBooking, 'token'>, doc: DocKind) => `${BUSINESS_CONFIG.WEBSITE_URL}/trip/${b.token}/?doc=${doc}`;
export const driverUrl = (b: Pick<AdminBooking, 'driver_token'>) => `${BUSINESS_CONFIG.WEBSITE_URL}/driver/${b.driver_token}/`;

export const phoneDigits = (phone?: string | null) => (phone || '').replace(/[^\d]/g, '');
export const waLink = (phone: string | null | undefined, text: string) => {
    const d = phoneDigits(phone);
    return `https://wa.me/${d}?text=${encodeURIComponent(text)}`;
};

export const tagList = (tags?: string | null) => (tags || '').split(',').map((t) => t.trim()).filter(Boolean);

// ---------------------------------------------------------------- formatting

export function formatTripDate(date?: string | null, time?: string | null) {
    if (!date) return time || '';
    const d = new Date(date + (date.length === 10 ? 'T00:00:00' : ''));
    const day = Number.isNaN(d.getTime()) ? date : d.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
    return time ? `${day}, ${formatTime(time)}` : day;
}

export function formatTime(time?: string | null) {
    if (!time) return '';
    const m = /^(\d{1,2}):(\d{2})/.exec(time);
    if (!m) return time;
    const h = Number(m[1]);
    return `${((h + 11) % 12) + 1}:${m[2]} ${h < 12 ? 'AM' : 'PM'}`;
}

/** Full route including extra legs and stops, one line per step. */
export function routeLines(b: Pick<AdminBooking, 'pickup_location' | 'destination' | 'legs' | 'stops'>) {
    const lines = [`${b.pickup_location || '?'} → ${b.destination || '?'}`];
    (b.legs || []).forEach((l) => lines.push(`${l.pickup || '?'} → ${l.destination || '?'}${l.date ? ` (${formatTripDate(l.date, l.time)})` : ''}`));
    if ((b.stops || []).length) lines.push(`Stops: ${(b.stops || []).join(', ')}`);
    return lines;
}

// ---------------------------------------------------------------- email typo check

const DOMAIN_FIXES: Record<string, string> = {
    'gmail.con': 'gmail.com', 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.cm': 'gmail.com',
    'gamil.com': 'gmail.com', 'hotmail.con': 'hotmail.com', 'hotmial.com': 'hotmail.com', 'yahoo.con': 'yahoo.com',
    'yahooo.com': 'yahoo.com', 'outlook.con': 'outlook.com', 'icloud.con': 'icloud.com',
};

/** Returns a suggested correction when an email domain looks mistyped. */
export function emailSuggestion(email?: string | null): string | null {
    const m = /^([^@\s]+)@([^@\s]+)$/.exec((email || '').trim().toLowerCase());
    if (!m) return email ? 'invalid' : null;
    const fix = DOMAIN_FIXES[m[2]] || (m[2].endsWith('.con') ? m[2].replace(/\.con$/, '.com') : null);
    return fix ? `${m[1]}@${fix}` : null;
}

// ---------------------------------------------------------------- messages

const greeting = (b: Pick<AdminBooking, 'name'>) => `Assalamu Alaikum${b.name ? ' ' + b.name.split(' ')[0] : ''},`;

function tripBlock(b: AdminBooking) {
    return [
        `📍 From: ${b.pickup_location || '-'}`,
        `🏁 To: ${b.destination || '-'}`,
        ...(b.legs || []).map((l, i) => `➕ Leg ${i + 2}: ${l.pickup} → ${l.destination}${l.date ? ` (${formatTripDate(l.date, l.time)})` : ''}`),
        (b.stops || []).length ? `🕌 Stops: ${(b.stops || []).join(', ')}` : '',
        `📅 ${formatTripDate(b.date, b.time) || 'Date TBC'}`,
        b.round_trip ? `🔁 Return: ${formatTripDate(b.return_date, b.return_time) || 'TBC'}` : '',
        b.flight_number ? `✈️ Flight: ${b.flight_number}` : '',
        `🚘 ${b.vehicle || 'Vehicle TBC'} · 👥 ${b.passengers || '?'} pax · 🧳 ${b.luggage || 0} bags`,
    ].filter(Boolean).join('\n');
}

export const WHATSAPP_TEMPLATES: { key: string; label: string; build: (b: AdminBooking) => string }[] = [
    {
        key: 'hello', label: 'Hello',
        build: (b) => `${greeting(b)}\n\nThank you for contacting ${BUSINESS_CONFIG.NAME}. We have received your booking request (${bookingRef(b)}) and will share the details shortly.`,
    },
    {
        key: 'price', label: 'Price Info',
        build: (b) => {
            const t = bookingTotals(b);
            const opts = (b.vehicle_options || []).filter((o) => o.vehicle && o.price);
            return [
                greeting(b), '', `Here is your quotation ${bookingRef(b)}:`, '', tripBlock(b), '',
                t.hasPrice ? `💰 Total: ${formatMoney(t.total, b.currency || 'SAR')}${b.add_vat ? ' (incl. 15% VAT)' : ''}` : '',
                ...(opts.length ? ['', 'Other vehicle options:', ...opts.map((o) => `• ${o.vehicle}: ${formatMoney(o.price, b.currency || 'SAR')}`)] : []),
                '', `View & accept: ${docUrl(b, 'quotation')}`,
            ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
        },
    },
    {
        key: 'driver', label: 'Driver Info',
        build: (b) => [
            greeting(b), '', `Your booking ${bookingRef(b)} is confirmed ✅`, '',
            `👤 Driver: ${b.driver_name || 'TBC'}`,
            b.driver_phone ? `📞 Driver phone: ${b.driver_phone}` : '',
            `🚘 Vehicle: ${b.actual_vehicle || b.vehicle || 'TBC'}${b.vehicle_plate ? ` (${b.vehicle_plate})` : ''}`,
            `📅 Pickup: ${formatTripDate(b.date, b.time)}`,
            `📍 ${b.pickup_location || ''}`,
            '', 'Have a safe journey!',
        ].filter(Boolean).join('\n'),
    },
    {
        key: 'enroute', label: 'Driver En Route',
        build: (b) => `${greeting(b)}\n\nYour driver ${b.driver_name || ''} is on the way to ${b.pickup_location || 'your pickup point'} 🚗${b.driver_phone ? `\nDriver phone: ${b.driver_phone}` : ''}${b.vehicle_plate ? `\nPlate: ${b.vehicle_plate}` : ''}`,
    },
    {
        key: 'thanks', label: 'Thank You',
        build: (b) => `${greeting(b)}\n\nThank you for travelling with ${BUSINESS_CONFIG.NAME} 🙏 We hope you had a comfortable journey. Your receipt: ${docUrl(b, 'receipt')}`,
    },
];

/** For partner companies: trip only, no customer contact details or our price. */
export const b2bMessage = (b: AdminBooking) =>
    [`🚖 Trip available (${bookingRef(b)})`, '', tripBlock(b), b.nationality ? `🌍 Nationality: ${b.nationality}` : '', b.notes ? `📝 ${b.notes}` : '']
        .filter(Boolean).join('\n');

export const clientDetailsMessage = (b: AdminBooking) =>
    [[`👤 ${b.name || '-'}`, `📞 ${b.phone || '-'}`, b.email ? `📧 ${b.email}` : '', b.nationality ? `🌍 ${b.nationality}` : '']
        .filter(Boolean).join('\n'), tripBlock(b)].join('\n\n');

export function driverMessage(b: AdminBooking) {
    const t = bookingTotals(b);
    const collect = b.payment_method === 'Cash to Driver' && b.payment_status !== 'paid' && t.balance > 0;
    return [
        `🚖 New trip ${bookingRef(b)}`, '', tripBlock(b), '',
        `👤 Customer: ${b.name || '-'} · 📞 ${b.phone || '-'}`,
        b.nationality ? `🌍 ${b.nationality}` : '',
        collect ? `💵 Collect cash: ${formatMoney(t.balance, b.currency || 'SAR')}` : '💳 Already paid – do not collect',
        b.notes ? `📝 ${b.notes}` : '',
        '', `Trip page (mark arrived / started / completed): ${driverUrl(b)}`,
    ].filter(Boolean).join('\n');
}

export const escapeHtml = (v: unknown) =>
    String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
