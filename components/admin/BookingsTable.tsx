'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    Car, Search, Users, ChevronRight, Download, X, Clock, CalendarClock, CalendarDays, Wallet, UserX, Plane, ArrowUpDown,
} from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import {
    type AdminBooking, BOOKING_STATUSES, statusInfo, bookingRef, bookingTotals, formatMoney, formatTime, phoneDigits, tagList,
} from '@/lib/booking-admin';

const STATUS_TABS = [{ value: 'all', label: 'All' }, ...BOOKING_STATUSES.map((s) => ({ value: s.value, label: s.label }))];

const WHEN = [
    { value: 'all', label: 'Any date' },
    { value: 'today', label: 'Today' },
    { value: 'upcoming', label: 'Upcoming' },
    { value: 'past', label: 'Past' },
    { value: 'nodate', label: 'No date' },
];

const PAGE = 50;
const DONE = ['completed', 'cancelled'];

/** YYYY-MM-DD in Saudi time, `offset` days from today. */
const saudiDay = (offset = 0) =>
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(Date.now() + offset * 86_400_000));
const tripDay = (b: AdminBooking) => (b.date || '').slice(0, 10);

function dayLabel(iso: string, today: string, tomorrow: string) {
    if (!iso) return { main: 'No date', sub: '', tone: 'muted' as const };
    const d = new Date(iso + 'T00:00:00Z');
    const pretty = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
    if (iso === today) return { main: 'Today', sub: pretty, tone: 'today' as const };
    if (iso === tomorrow) return { main: 'Tomorrow', sub: pretty, tone: 'soon' as const };
    const days = Math.round((d.getTime() - new Date(today + 'T00:00:00Z').getTime()) / 86_400_000);
    if (days > 0 && days <= 7) return { main: pretty, sub: `in ${days} days`, tone: 'soon' as const };
    if (days < 0) return { main: pretty, sub: d.getUTCFullYear() !== new Date().getUTCFullYear() ? String(d.getUTCFullYear()) : 'past', tone: 'past' as const };
    return { main: pretty, sub: d.getUTCFullYear() !== new Date().getUTCFullYear() ? String(d.getUTCFullYear()) : '', tone: 'future' as const };
}

function ago(iso: string) {
    const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
    if (mins < 60) return `${mins}m ago`;
    if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
    const days = Math.floor(mins / 1440);
    return days < 30 ? `${days}d ago` : new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function paymentChip(b: AdminBooking) {
    const t = bookingTotals(b);
    if (!t.hasPrice) return null;
    if (b.payment_status === 'paid') return { label: 'Paid', cls: 'bg-green-50 text-green-700 ring-green-600/20' };
    if (b.payment_status === 'partial' || t.deposit > 0) return { label: 'Part paid', cls: 'bg-amber-50 text-amber-700 ring-amber-600/20' };
    return { label: 'Unpaid', cls: 'bg-gray-50 text-gray-600 ring-gray-500/20' };
}

const needsDriver = (b: AdminBooking) => ['accepted', 'confirmed', 'in_progress'].includes(b.status || '') && !b.driver_name;

function exportCsv(rows: AdminBooking[]) {
    const head = ['Ref', 'Status', 'Trip date', 'Time', 'Customer', 'Phone', 'Email', 'From', 'To', 'Vehicle', 'Passengers', 'Driver', 'Currency', 'Total', 'Deposit', 'Balance', 'Driver cost', 'Profit', 'Payment', 'Booked on'];
    const lines = rows.map((b) => {
        const t = bookingTotals(b);
        return [bookingRef(b), statusInfo(b.status).label, tripDay(b), b.time, b.name, b.phone, b.email, b.pickup_location, b.destination, b.vehicle, b.passengers,
            b.driver_name, b.currency || 'SAR', t.hasPrice ? t.total : '', t.deposit || '', t.hasPrice ? t.balance : '', t.cost ?? '', t.profit ?? '', b.payment_status, (b.created_at || '').slice(0, 10)];
    });
    const csv = [head, ...lines].map((r) => r.map((v) => {
        const x = v == null ? '' : String(v);
        return /[",\n\r]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x;
    }).join(',')).join('\r\n');
    // BOM so Excel reads Arabic / accented names correctly.
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `bookings-${saudiDay()}.csv` });
    a.click();
    URL.revokeObjectURL(url);
}

function Kpi({ label, value, sub, icon: Icon, active, warn, onClick }: {
    label: string; value: string | number; sub: string; icon: typeof Clock; active: boolean; warn?: boolean; onClick: () => void;
}) {
    return (
        <button onClick={onClick} aria-pressed={active}
            className={`text-left bg-white rounded-xl border p-4 transition-all hover:shadow-md ${active ? 'border-luxury-gold ring-2 ring-luxury-gold/30' : 'border-gray-200'}`}>
            <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">{label}</span>
                <span className={`h-7 w-7 rounded-lg flex items-center justify-center ${warn ? 'bg-red-50 text-red-600' : 'bg-luxury-gold/10 text-yellow-700'}`}><Icon className="h-4 w-4" /></span>
            </div>
            <div className="text-2xl font-bold text-gray-900 mt-1 tabular-nums">{value}</div>
            <div className={`text-xs mt-0.5 truncate ${warn ? 'text-red-600 font-medium' : 'text-gray-500'}`}>{sub}</div>
        </button>
    );
}

export default function BookingsTable({ bookings }: { bookings: AdminBooking[] }) {
    const router = useRouter();
    const [status, setStatus] = useState('all');
    const [query, setQuery] = useState('');
    const [when, setWhen] = useState('all');
    const [sort, setSort] = useState<'booked' | 'trip'>('booked');
    const [quick, setQuick] = useState<'' | 'quote' | 'today' | 'week' | 'driver'>('');
    const [shown, setShown] = useState(PAGE);

    const today = saudiDay(0);
    const tomorrow = saudiDay(1);
    const weekEnd = saudiDay(7);

    const kpi = useMemo(() => {
        const open = bookings.filter((b) => !DONE.includes(b.status || ''));
        const due = open.filter((b) => bookingTotals(b).hasPrice && b.payment_status !== 'paid' && ['accepted', 'confirmed', 'in_progress'].includes(b.status || ''));
        return {
            quote: bookings.filter((b) => (b.status || 'pending') === 'pending').length,
            today: open.filter((b) => tripDay(b) === today).length,
            week: open.filter((b) => tripDay(b) >= today && tripDay(b) <= weekEnd).length,
            driver: open.filter((b) => needsDriver(b) && tripDay(b) >= today).length,
            balance: due.reduce((s, b) => s + bookingTotals(b).balance, 0),
        };
    }, [bookings, today, weekEnd]);

    const counts = useMemo(() => {
        const c: Record<string, number> = { all: bookings.length };
        bookings.forEach((b) => { const s = b.status || 'pending'; c[s] = (c[s] || 0) + 1; });
        return c;
    }, [bookings]);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = bookings.filter((b) => {
            const s = b.status || 'pending';
            const d = tripDay(b);
            if (quick === 'quote' && s !== 'pending') return false;
            if (quick === 'today' && (d !== today || DONE.includes(s))) return false;
            if (quick === 'week' && (!(d >= today && d <= weekEnd) || DONE.includes(s))) return false;
            if (quick === 'driver' && !(needsDriver(b) && d >= today)) return false;
            if (status !== 'all' && s !== status) return false;
            if (when === 'today' && d !== today) return false;
            if (when === 'upcoming' && !(d >= today)) return false;
            if (when === 'past' && !(d && d < today)) return false;
            if (when === 'nodate' && d) return false;
            if (!q) return true;
            return [bookingRef(b), b.phone, b.name, b.email, b.pickup_location, b.destination, b.vehicle, b.flight_number, b.driver_name, b.tags]
                .some((v) => v?.toLowerCase().includes(q));
        });
        if (sort === 'trip' || quick === 'today' || quick === 'week' || quick === 'driver') {
            const key = (b: AdminBooking) => (tripDay(b) || '9999') + (b.time || '99:99');
            const dir = when === 'past' ? -1 : 1;
            list.sort((a, b) => key(a).localeCompare(key(b)) * dir);
        }
        return list;
    }, [bookings, status, query, when, sort, quick, today, weekEnd]);

    const filtered = status !== 'all' || when !== 'all' || !!query || !!quick;
    const reset = () => { setStatus('all'); setWhen('all'); setQuery(''); setQuick(''); setSort('booked'); setShown(PAGE); };
    const toggleQuick = (k: typeof quick) => { setQuick((x) => (x === k ? '' : k)); setShown(PAGE); };
    const open = (id: string) => router.push(`/admin/bookings/${id}`);
    const page = visible.slice(0, shown);

    return (
        <div className="space-y-4">
            {/* Quick views */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                <Kpi label="Need a quote" value={kpi.quote} sub="New requests" icon={Clock} active={quick === 'quote'} warn={kpi.quote > 0} onClick={() => toggleQuick('quote')} />
                <Kpi label="Today" value={kpi.today} sub="Pickups today" icon={CalendarClock} active={quick === 'today'} onClick={() => toggleQuick('today')} />
                <Kpi label="Next 7 days" value={kpi.week} sub="Upcoming pickups" icon={CalendarDays} active={quick === 'week'} onClick={() => toggleQuick('week')} />
                <Kpi label="No driver" value={kpi.driver} sub="Confirmed, driver missing" icon={UserX} active={quick === 'driver'} warn={kpi.driver > 0} onClick={() => toggleQuick('driver')} />
                <div className="col-span-2 lg:col-span-1 bg-white rounded-xl border border-gray-200 p-4">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">To collect</span>
                        <span className="h-7 w-7 rounded-lg flex items-center justify-center bg-luxury-gold/10 text-yellow-700"><Wallet className="h-4 w-4" /></span>
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mt-1 tabular-nums truncate">{formatMoney(kpi.balance)}</div>
                    <div className="text-xs text-gray-500 mt-0.5">Balance on confirmed trips</div>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                {/* Status tabs */}
                <div className="border-b border-gray-200 overflow-x-auto">
                    <nav className="flex min-w-max px-2" aria-label="Filter by status">
                        {STATUS_TABS.filter((t) => t.value === 'all' || counts[t.value]).map((t) => {
                            const active = status === t.value;
                            return (
                                <button key={t.value} onClick={() => { setStatus(t.value); setShown(PAGE); }} aria-current={active ? 'page' : undefined}
                                    className={`relative px-3 py-3 text-sm font-medium whitespace-nowrap transition-colors ${active ? 'text-gray-900' : 'text-gray-500 hover:text-gray-800'}`}>
                                    {t.label}
                                    <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[11px] tabular-nums ${active ? 'bg-luxury-black text-white' : 'bg-gray-100 text-gray-600'}`}>{counts[t.value] || 0}</span>
                                    {active && <span className="absolute inset-x-2 -bottom-px h-0.5 bg-luxury-gold rounded-full" />}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                {/* Toolbar */}
                <div className="p-3 flex flex-col xl:flex-row gap-3 xl:items-center border-b border-gray-100 bg-gray-50/60">
                    <div className="relative flex-1 min-w-0">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setShown(PAGE); }}
                            placeholder="Search by ref, name, phone, route, flight or driver"
                            className="w-full h-9 pl-9 pr-3 border border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold/40 focus:border-luxury-gold" />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex rounded-lg border border-gray-300 bg-white p-0.5" role="group" aria-label="Trip date">
                            {WHEN.map((w) => (
                                <button key={w.value} onClick={() => { setWhen(w.value); if (w.value !== 'all') setSort('trip'); setShown(PAGE); }}
                                    className={`px-2.5 h-7 rounded-md text-xs font-semibold transition-colors ${when === w.value ? 'bg-luxury-black text-white' : 'text-gray-600 hover:bg-gray-100'}`}>{w.label}</button>
                            ))}
                        </div>
                        <label className="relative inline-flex items-center">
                            <ArrowUpDown className="absolute left-2.5 h-3.5 w-3.5 text-gray-400 pointer-events-none" />
                            <select value={sort} onChange={(e) => setSort(e.target.value as 'booked' | 'trip')} aria-label="Sort bookings"
                                className="h-8 pl-8 pr-3 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700">
                                <option value="booked">Newest booking</option>
                                <option value="trip">Trip date</option>
                            </select>
                        </label>
                        <button onClick={() => exportCsv(visible)} disabled={!visible.length}
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50">
                            <Download className="w-3.5 h-3.5" /> Export
                        </button>
                    </div>
                </div>

                <div className="px-4 py-2 flex items-center justify-between text-xs text-gray-500 border-b border-gray-100">
                    <span><b className="text-gray-900 tabular-nums">{visible.length}</b> of {bookings.length} bookings</span>
                    {filtered && <button onClick={reset} className="inline-flex items-center gap-1 font-semibold text-gray-600 hover:text-gray-900"><X className="w-3.5 h-3.5" /> Clear filters</button>}
                </div>

                {visible.length === 0 ? (
                    <div className="p-14 text-center">
                        <Car className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                        <p className="font-medium text-gray-900">{bookings.length === 0 ? 'No bookings yet' : 'No bookings match'}</p>
                        <p className="text-sm text-gray-500 mt-1">{bookings.length === 0 ? 'New website bookings will appear here.' : 'Try another filter or search.'}</p>
                        {filtered && <button onClick={reset} className="mt-4 px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold hover:bg-gray-50">Clear filters</button>}
                    </div>
                ) : (
                    <>
                        {/* Desktop table */}
                        <div className="hidden lg:block overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 text-[11px] uppercase tracking-wider text-gray-500">
                                    <tr>
                                        <th className="px-4 py-2.5 text-left font-semibold">Booking</th>
                                        <th className="px-4 py-2.5 text-left font-semibold">Pickup</th>
                                        <th className="px-4 py-2.5 text-left font-semibold">Route</th>
                                        <th className="px-4 py-2.5 text-left font-semibold">Customer</th>
                                        <th className="px-4 py-2.5 text-left font-semibold">Driver</th>
                                        <th className="px-4 py-2.5 text-right font-semibold">Amount</th>
                                        <th className="px-4 py-2.5 text-left font-semibold">Status</th>
                                        <th className="w-8" />
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {page.map((b) => {
                                        const s = statusInfo(b.status);
                                        const t = bookingTotals(b);
                                        const pay = paymentChip(b);
                                        const day = dayLabel(tripDay(b), today, tomorrow);
                                        const digits = phoneDigits(b.phone);
                                        const tags = tagList(b.tags);
                                        return (
                                            <tr key={b.id} onClick={() => open(b.id)}
                                                className={`group cursor-pointer hover:bg-amber-50/40 ${day.tone === 'today' && !DONE.includes(b.status || '') ? 'bg-amber-50/30 shadow-[inset_3px_0_0_0_#C4A975]' : ''} ${b.status === 'cancelled' ? 'opacity-60' : ''}`}>
                                                <td className="px-4 py-3 align-top">
                                                    <Link href={`/admin/bookings/${b.id}`} onClick={(e) => e.stopPropagation()} className="font-mono text-[13px] font-semibold text-gray-900 hover:text-yellow-700">{bookingRef(b)}</Link>
                                                    <div className="text-xs text-gray-400 mt-0.5">{ago(b.created_at)}</div>
                                                    {tags.length > 0 && <div className="flex flex-wrap gap-1 mt-1">{tags.slice(0, 2).map((tag) => <span key={tag} className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-luxury-gold/15 text-yellow-900">{tag}</span>)}</div>}
                                                </td>
                                                <td className="px-4 py-3 align-top whitespace-nowrap">
                                                    <div className={`font-semibold ${day.tone === 'today' ? 'text-yellow-700' : day.tone === 'muted' ? 'text-gray-400' : day.tone === 'past' ? 'text-gray-500' : 'text-gray-900'}`}>{day.main}</div>
                                                    <div className="text-xs text-gray-500">{[formatTime(b.time), day.sub].filter(Boolean).join(' · ') || ' '}</div>
                                                </td>
                                                <td className="px-4 py-3 align-top max-w-[280px]">
                                                    <div className="flex items-start gap-2">
                                                        <div className="flex flex-col items-center pt-1.5 shrink-0" aria-hidden="true">
                                                            <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
                                                            <span className="w-px h-3.5 bg-gray-300" />
                                                            <span className="h-1.5 w-1.5 rounded-full bg-luxury-gold" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="truncate text-gray-900" title={b.pickup_location || undefined}>{b.pickup_location || '—'}</div>
                                                            <div className="truncate text-gray-900" title={b.destination || undefined}>{b.destination || '—'}</div>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-gray-500 mt-1 pl-3.5">
                                                        <span className="flex items-center gap-1 truncate max-w-[160px]"><Car className="w-3 h-3 shrink-0" />{b.vehicle || 'Any vehicle'}</span>
                                                        <span className="flex items-center gap-1"><Users className="w-3 h-3" />{b.passengers || '?'}</span>
                                                        {b.flight_number && <span className="flex items-center gap-1"><Plane className="w-3 h-3" />{b.flight_number}</span>}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 align-top">
                                                    <div className="flex items-center gap-2">
                                                        <div className="min-w-0">
                                                            <div className="font-medium text-gray-900 truncate max-w-[160px]">{b.name || 'Unnamed'}</div>
                                                            <div className="text-xs text-gray-500 tabular-nums">{b.phone || 'No phone'}</div>
                                                        </div>
                                                        {digits && (
                                                            <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}
                                                                className="ml-auto h-7 w-7 shrink-0 inline-flex items-center justify-center rounded-md text-[#128C7E] hover:bg-[#25D366]/10" aria-label={`WhatsApp ${b.name || 'customer'}`} title="WhatsApp">
                                                                <FaWhatsapp className="w-4 h-4" />
                                                            </a>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 align-top">
                                                    {b.driver_name
                                                        ? <span className="text-gray-900">{b.driver_name}</span>
                                                        : needsDriver(b)
                                                            ? <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600"><UserX className="w-3.5 h-3.5" /> Assign driver</span>
                                                            : <span className="text-gray-300">—</span>}
                                                </td>
                                                <td className="px-4 py-3 align-top text-right whitespace-nowrap">
                                                    {t.hasPrice ? (
                                                        <>
                                                            <div className="font-semibold text-gray-900 tabular-nums">{formatMoney(t.total, b.currency || 'SAR')}</div>
                                                            {pay && <span className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ring-1 ring-inset ${pay.cls}`}>{pay.label}</span>}
                                                        </>
                                                    ) : <span className="text-xs font-medium text-orange-600">Not quoted</span>}
                                                </td>
                                                <td className="px-4 py-3 align-top">
                                                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${s.cls}`}>{s.label}</span>
                                                </td>
                                                <td className="pr-3 py-3 align-top"><ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-600 mt-0.5" /></td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile cards */}
                        <ul className="lg:hidden divide-y divide-gray-100">
                            {page.map((b) => {
                                const s = statusInfo(b.status);
                                const t = bookingTotals(b);
                                const pay = paymentChip(b);
                                const day = dayLabel(tripDay(b), today, tomorrow);
                                const digits = phoneDigits(b.phone);
                                return (
                                    <li key={b.id} className={`relative ${day.tone === 'today' && !DONE.includes(b.status || '') ? 'shadow-[inset_3px_0_0_0_#C4A975] bg-amber-50/30' : ''}`}>
                                        <Link href={`/admin/bookings/${b.id}`} className="block p-4 active:bg-gray-50">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-mono text-[13px] font-semibold text-gray-900">{bookingRef(b)}</span>
                                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${s.cls}`}>{s.label}</span>
                                                    </div>
                                                    <div className="font-medium text-gray-900 mt-1 truncate">{b.name || 'Unnamed'}</div>
                                                </div>
                                                <div className="text-right shrink-0">
                                                    {t.hasPrice ? <div className="font-semibold tabular-nums">{formatMoney(t.total, b.currency || 'SAR')}</div> : <div className="text-xs font-medium text-orange-600">Not quoted</div>}
                                                    {pay && <span className={`inline-block mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold ring-1 ring-inset ${pay.cls}`}>{pay.label}</span>}
                                                </div>
                                            </div>
                                            <div className="text-sm text-gray-700 mt-2 truncate">{b.pickup_location || '—'} → {b.destination || '—'}</div>
                                            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500 mt-1.5 pr-10">
                                                <span className={`font-semibold ${day.tone === 'today' ? 'text-yellow-700' : ''}`}>{day.main}{b.time ? ` · ${formatTime(b.time)}` : ''}</span>
                                                <span>{b.vehicle || 'Any vehicle'}</span>
                                                <span>{b.passengers || '?'} pax</span>
                                                {needsDriver(b) && <span className="font-semibold text-red-600">No driver</span>}
                                            </div>
                                        </Link>
                                        {digits && (
                                            <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer"
                                                className="absolute right-4 bottom-4 h-8 w-8 inline-flex items-center justify-center rounded-full bg-[#25D366] text-white" aria-label="WhatsApp customer">
                                                <FaWhatsapp className="w-4 h-4" />
                                            </a>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>

                        {visible.length > shown && (
                            <div className="p-3 border-t border-gray-100 text-center">
                                <button onClick={() => setShown((n) => n + PAGE)} className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50">
                                    Show {Math.min(PAGE, visible.length - shown)} more <span className="text-gray-400 font-normal">({visible.length - shown} left)</span>
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
