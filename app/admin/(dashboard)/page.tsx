import Link from 'next/link';
import {
    MessageSquare, Clock, ArrowRight, Inbox, CalendarClock, CalendarDays, AlertTriangle, Receipt, Car,
    UserX, CheckCircle2, Plane, Users, Phone,
} from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { createClient } from '@/utils/supabase/server';
import StatusBadge, { formatDateTime } from '@/components/admin/StatusBadge';
import NewBookingButton from '@/components/admin/booking/NewBookingButton';
import {
    type AdminBooking, bookingRef, formatTime, waLink, phoneDigits, driverMessage, WHATSAPP_TEMPLATES,
} from '@/lib/booking-admin';
import { type Invoice, invoiceTotals, isOverdue, formatMoney } from '@/lib/invoices';

export const revalidate = 0;

const TZ = 'Asia/Riyadh';
const DONE = ['completed', 'cancelled'];

/** YYYY-MM-DD in Saudi time, `offset` days from today. */
function saudiDay(offset = 0) {
    const d = new Date(Date.now() + offset * 86_400_000);
    return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

function saudiMinutesNow() {
    const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()).split(':').map(Number);
    return h * 60 + m;
}

const minutesOf = (time?: string | null) => {
    const m = /^(\d{1,2}):(\d{2})/.exec(time || '');
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

const dayLabel = (iso: string) =>
    new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' });

/** One pickup to remind about: the outbound trip or the return leg of a round trip. */
type Trip = { b: AdminBooking; day: string; time: string | null; leg: 'out' | 'return'; from: string; to: string };

function tripsOf(rows: AdminBooking[], from: string, to: string): Trip[] {
    const out: Trip[] = [];
    for (const b of rows) {
        if (DONE.includes(b.status || '')) continue;
        const day = (b.date || '').slice(0, 10);
        if (day >= from && day <= to) out.push({ b, day, time: b.time, leg: 'out', from: b.pickup_location || '', to: b.destination || '' });
        const rd = (b.return_date || '').slice(0, 10);
        if (b.round_trip && rd >= from && rd <= to) out.push({ b, day: rd, time: b.return_time, leg: 'return', from: b.destination || '', to: b.pickup_location || '' });
    }
    return out.sort((x, y) => (x.day + (x.time || '99:99')).localeCompare(y.day + (y.time || '99:99')));
}

function countdown(t: Trip, today: string, nowMin: number) {
    if (t.day !== today) return null;
    const m = minutesOf(t.time);
    if (m == null) return null;
    const diff = m - nowMin;
    if (diff < -30) return { text: 'Started / passed', cls: 'bg-gray-100 text-gray-600' };
    if (diff <= 0) return { text: 'Now', cls: 'bg-red-600 text-white' };
    const text = diff < 60 ? `in ${diff} min` : `in ${Math.floor(diff / 60)}h ${diff % 60 ? `${diff % 60}m` : ''}`.trim();
    return { text, cls: diff <= 120 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800' };
}

function TripRow({ t, today, nowMin }: { t: Trip; today: string; nowMin: number }) {
    const { b } = t;
    const cd = countdown(t, today, nowMin);
    const remind = WHATSAPP_TEMPLATES.find((x) => x.key === 'driver');
    return (
        <li className="p-4 flex flex-col sm:flex-row sm:items-center gap-3 hover:bg-gray-50">
            <div className="sm:w-24 shrink-0 flex sm:flex-col items-center sm:items-start gap-2 sm:gap-1">
                <div className="text-lg font-bold text-gray-900 leading-none">{formatTime(t.time) || 'Time TBC'}</div>
                {cd && <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${cd.cls}`}>{cd.text}</span>}
            </div>
            <Link href={`/admin/bookings/${b.id}`} className="flex-1 min-w-0 group">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-semibold text-gray-900 group-hover:text-luxury-gold">{b.name || 'No name'}</span>
                    <span className="text-xs text-gray-400">{bookingRef(b)}</span>
                    {t.leg === 'return' && <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 text-[10px] font-bold uppercase">Return</span>}
                    <StatusBadge status={b.status} />
                </div>
                <div className="text-sm text-gray-700 truncate">{t.from || '?'} → {t.to || '?'}</div>
                <div className="text-xs text-gray-500 flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
                    {b.vehicle && <span className="flex items-center gap-1"><Car className="w-3 h-3" />{b.vehicle}</span>}
                    {b.passengers && <span className="flex items-center gap-1"><Users className="w-3 h-3" />{b.passengers}</span>}
                    {b.flight_number && <span className="flex items-center gap-1"><Plane className="w-3 h-3" />{b.flight_number}</span>}
                    {b.driver_name
                        ? <span className="text-green-700">Driver: {b.driver_name}</span>
                        : <span className="text-red-600 font-semibold flex items-center gap-1"><UserX className="w-3 h-3" />No driver yet</span>}
                    {b.payment_status === 'paid' ? <span className="text-green-700">Paid</span> : b.payment_status ? <span className="text-amber-700 capitalize">{b.payment_status}</span> : null}
                </div>
            </Link>
            <div className="flex gap-1.5 shrink-0">
                {b.phone && <a href={`tel:${b.phone}`} className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-gray-200 bg-white hover:bg-gray-50" title="Call customer" aria-label="Call customer"><Phone className="w-4 h-4" /></a>}
                {phoneDigits(b.phone) && remind && b.driver_name && (
                    <a href={waLink(b.phone, remind.build(b))} target="_blank" rel="noopener noreferrer" className="h-8 px-2 inline-flex items-center gap-1 rounded-md border border-gray-200 bg-white text-xs font-semibold text-[#128C7E] hover:bg-gray-50" title="Send driver details to the customer">
                        <FaWhatsapp className="w-4 h-4" /> Customer
                    </a>
                )}
                {phoneDigits(b.driver_phone) && (
                    <a href={waLink(b.driver_phone, driverMessage(b))} target="_blank" rel="noopener noreferrer" className="h-8 px-2 inline-flex items-center gap-1 rounded-md border border-gray-200 bg-white text-xs font-semibold text-[#128C7E] hover:bg-gray-50" title="Send the trip to the driver">
                        <FaWhatsapp className="w-4 h-4" /> Driver
                    </a>
                )}
            </div>
        </li>
    );
}

function Section({ title, icon: Icon, count, children, tone = 'gray', action }: {
    title: string; icon: typeof Clock; count?: number; children: React.ReactNode; tone?: 'gray' | 'gold' | 'red'; action?: React.ReactNode;
}) {
    const head = { gray: 'text-gray-400', gold: 'text-luxury-gold', red: 'text-red-500' }[tone];
    return (
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-gray-100 flex justify-between items-center gap-3">
                <h2 className="font-bold text-gray-900 flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${head}`} /> {title}
                    {count != null && <span className="text-xs font-semibold text-gray-500 bg-gray-100 rounded-full px-2 py-0.5">{count}</span>}
                </h2>
                {action}
            </div>
            {children}
        </section>
    );
}

export default async function AdminDashboard() {
    const supabase = await createClient();
    const today = saudiDay(0);
    const tomorrow = saudiDay(1);
    const weekEnd = saudiDay(7);
    const monthAgo = saudiDay(-30);
    const nowMin = saudiMinutesNow();

    const [byDate, byReturn, pending, unread, recentMessages, invoices] = await Promise.all([
        supabase.from('bookings').select('*').gte('date', monthAgo).lte('date', weekEnd).limit(1000),
        supabase.from('bookings').select('*').eq('round_trip', true).gte('return_date', today).lte('return_date', weekEnd).limit(500),
        supabase.from('bookings').select('*').in('status', ['pending', 'accepted']).order('created_at', { ascending: false }).limit(50),
        supabase.from('contact_submissions').select('*', { count: 'exact', head: true }).or('status.is.null,status.neq.read'),
        supabase.from('contact_submissions').select('id, name, subject, status, created_at').order('created_at', { ascending: false }).limit(5),
        supabase.from('invoices').select('id, status, due_date, items, discount, vat_percent, amount_paid').in('status', ['issued', 'partial']),
    ]);

    // Merge both queries without duplicates.
    const rows = new Map<string, AdminBooking>();
    [...(byDate.data || []), ...(byReturn.data || [])].forEach((b) => rows.set(b.id, b as AdminBooking));
    const all = [...rows.values()];

    const todays = tripsOf(all, today, today);
    const tomorrows = tripsOf(all, tomorrow, tomorrow);
    const week = tripsOf(all, saudiDay(2), weekEnd);
    const noDriver = tripsOf(all, today, tomorrow).filter((t) => !t.b.driver_name);
    // Trips whose date has passed but were never marked completed or cancelled.
    const notClosed = all.filter((b) => (b.date || '') < today && (b.date || '') >= monthAgo && !DONE.includes(b.status || '') && !['pending', 'quoted'].includes(b.status || 'pending'));
    const awaiting = ((pending.data || []) as AdminBooking[]);
    const needQuote = awaiting.filter((b) => (b.status || 'pending') === 'pending');
    const accepted = awaiting.filter((b) => b.status === 'accepted');

    const open = (invoices.data || []) as Pick<Invoice, 'id' | 'status' | 'due_date' | 'items' | 'discount' | 'vat_percent' | 'amount_paid'>[];
    const outstanding = open.reduce((s, i) => s + invoiceTotals(i).balance, 0);
    const overdue = open.filter(isOverdue);

    const weekByDay = new Map<string, Trip[]>();
    week.forEach((t) => weekByDay.set(t.day, [...(weekByDay.get(t.day) || []), t]));

    const stats = [
        { label: "Today's trips", value: todays.length, sub: noDriver.length ? `${noDriver.length} without driver (today/tomorrow)` : 'All drivers assigned', icon: CalendarClock, href: '#today', warn: noDriver.length > 0 },
        { label: 'Tomorrow', value: tomorrows.length, sub: `${week.length} more this week`, icon: CalendarDays, href: '#tomorrow' },
        { label: 'Need a quote', value: needQuote.length, sub: accepted.length ? `${accepted.length} quote(s) accepted, confirm them` : 'New booking requests', icon: Clock, href: '/admin/bookings', warn: needQuote.length + accepted.length > 0 },
        { label: 'Unpaid invoices', value: formatMoney(outstanding), sub: overdue.length ? `${overdue.length} overdue` : `${open.length} open`, icon: Receipt, href: overdue.length ? '/admin/invoices?f=overdue' : '/admin/invoices?f=unpaid', warn: overdue.length > 0 },
        { label: 'Unread messages', value: unread.count ?? 0, sub: 'Contact form', icon: MessageSquare, href: '/admin/messages?filter=unread' },
    ];

    const empty = (text: string) => <div className="p-6 text-center text-gray-400 text-sm">{text}</div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                    <h1 className="text-2xl md:text-3xl font-serif font-bold text-luxury-black">Dashboard</h1>
                    <p className="text-gray-500 mt-1">{dayLabel(today)} · Saudi time {String(Math.floor(nowMin / 60)).padStart(2, '0')}:{String(nowMin % 60).padStart(2, '0')}</p>
                </div>
                <NewBookingButton />
            </div>

            <div className="grid gap-3 grid-cols-2 lg:grid-cols-5">
                {stats.map((s) => (
                    <Link key={s.label} href={s.href} className={`group bg-white rounded-xl border p-4 shadow-sm hover:shadow-md transition-shadow ${s.warn ? 'border-red-200' : 'border-gray-200'}`}>
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">{s.label}</span>
                            <s.icon className={`h-4 w-4 ${s.warn ? 'text-red-500' : 'text-luxury-gold'}`} />
                        </div>
                        <div className="text-2xl font-bold text-gray-900 mt-1.5 truncate">{s.value}</div>
                        <div className={`text-xs mt-0.5 flex items-center ${s.warn ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                            <span className="truncate">{s.sub}</span><ArrowRight className="w-3 h-3 ml-1 shrink-0 group-hover:translate-x-1 transition-transform" />
                        </div>
                    </Link>
                ))}
            </div>

            {(noDriver.length > 0 || notClosed.length > 0 || accepted.length > 0) && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-2 text-sm">
                    <div className="font-bold text-amber-900 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Reminders</div>
                    <ul className="space-y-1.5 text-amber-900">
                        {noDriver.map((t) => (
                            <li key={`nd-${t.b.id}-${t.leg}`}>
                                🚖 <Link href={`/admin/bookings/${t.b.id}`} className="font-semibold underline">{t.b.name || bookingRef(t.b)}</Link>
                                {' '}{t.day === today ? 'today' : 'tomorrow'}{t.time ? ` at ${formatTime(t.time)}` : ''}{t.leg === 'return' ? ' (return)' : ''}: no driver assigned
                            </li>
                        ))}
                        {accepted.map((b) => (
                            <li key={`ac-${b.id}`}>✅ <Link href={`/admin/bookings/${b.id}`} className="font-semibold underline">{b.name || bookingRef(b)}</Link> accepted the quote: confirm the booking and send the invoice</li>
                        ))}
                        {notClosed.slice(0, 8).map((b) => (
                            <li key={`nc-${b.id}`}>📋 <Link href={`/admin/bookings/${b.id}`} className="font-semibold underline">{b.name || bookingRef(b)}</Link> trip on {b.date} is still &ldquo;{b.status}&rdquo;: mark it completed or cancelled</li>
                        ))}
                        {notClosed.length > 8 && <li>…and {notClosed.length - 8} more past trips not closed</li>}
                    </ul>
                </div>
            )}

            <div className="grid xl:grid-cols-[1fr_380px] gap-6 items-start">
                <div className="space-y-6 min-w-0">
                    <div id="today" className="scroll-mt-20">
                        <Section title={`Today · ${dayLabel(today)}`} icon={CalendarClock} count={todays.length} tone="gold">
                            {todays.length ? <ul className="divide-y divide-gray-100">{todays.map((t) => <TripRow key={`${t.b.id}-${t.leg}`} t={t} today={today} nowMin={nowMin} />)}</ul> : empty('No pickups today.')}
                        </Section>
                    </div>
                    <div id="tomorrow" className="scroll-mt-20">
                        <Section title={`Tomorrow · ${dayLabel(tomorrow)}`} icon={CalendarDays} count={tomorrows.length}>
                            {tomorrows.length ? <ul className="divide-y divide-gray-100">{tomorrows.map((t) => <TripRow key={`${t.b.id}-${t.leg}`} t={t} today={today} nowMin={nowMin} />)}</ul> : empty('No pickups tomorrow.')}
                        </Section>
                    </div>
                    <Section title="Rest of the week" icon={CalendarDays} count={week.length}>
                        {week.length ? (
                            <div className="divide-y divide-gray-100">
                                {[...weekByDay].map(([day, list]) => (
                                    <div key={day}>
                                        <div className="px-4 py-2 bg-gray-50 text-xs font-bold text-gray-600 uppercase tracking-wide">{dayLabel(day)} · {list.length}</div>
                                        <ul className="divide-y divide-gray-100">{list.map((t) => <TripRow key={`${t.b.id}-${t.leg}`} t={t} today={today} nowMin={nowMin} />)}</ul>
                                    </div>
                                ))}
                            </div>
                        ) : empty('Nothing else booked in the next 7 days.')}
                    </Section>
                </div>

                <div className="space-y-6">
                    <Section title="New requests" icon={Clock} count={needQuote.length} tone={needQuote.length ? 'red' : 'gray'}
                        action={<Link href="/admin/bookings" className="text-xs font-semibold text-luxury-gold hover:underline">All bookings</Link>}>
                        {needQuote.length ? (
                            <ul className="divide-y divide-gray-100">
                                {needQuote.slice(0, 8).map((b) => (
                                    <li key={b.id}>
                                        <Link href={`/admin/bookings/${b.id}`} className="p-3.5 flex items-center justify-between gap-3 hover:bg-gray-50">
                                            <div className="min-w-0">
                                                <div className="text-sm font-medium text-gray-900 truncate">{b.name || 'No name'} · {b.pickup_location} → {b.destination}</div>
                                                <div className="text-xs text-gray-500">Trip {b.date || 'TBC'} · asked {formatDateTime(b.created_at)}</div>
                                            </div>
                                            <ArrowRight className="w-4 h-4 text-gray-300 shrink-0" />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        ) : <div className="p-5 text-sm text-gray-500 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" /> All requests quoted.</div>}
                    </Section>

                    <Section title="Latest messages" icon={Inbox} count={unread.count ?? 0}
                        action={<Link href="/admin/messages" className="text-xs font-semibold text-luxury-gold hover:underline">View all</Link>}>
                        <div className="divide-y divide-gray-100">
                            {(recentMessages.data || []).map((m) => (
                                <Link key={m.id} href="/admin/messages" className="p-3.5 flex items-center justify-between gap-3 hover:bg-gray-50">
                                    <div className="min-w-0">
                                        <div className={`text-sm truncate ${m.status === 'read' ? 'text-gray-700' : 'font-semibold text-gray-900'}`}>{m.name} — {m.subject}</div>
                                        <div className="text-xs text-gray-500">{formatDateTime(m.created_at)}</div>
                                    </div>
                                    {m.status !== 'read' && <span className="h-2 w-2 rounded-full bg-luxury-gold shrink-0" />}
                                </Link>
                            ))}
                            {(recentMessages.data || []).length === 0 && empty('No messages yet.')}
                        </div>
                    </Section>
                </div>
            </div>
        </div>
    );
}
