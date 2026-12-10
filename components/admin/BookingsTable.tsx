'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Car, Calendar, Phone, Search, Users, ChevronRight, User, Truck } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import {
    type AdminBooking, BOOKING_STATUSES, statusInfo, bookingRef, bookingTotals, formatMoney, formatTripDate, phoneDigits, tagList,
} from '@/lib/booking-admin';

const FILTERS = [{ value: 'all', label: 'All' }, ...BOOKING_STATUSES];

export default function BookingsTable({ bookings }: { bookings: AdminBooking[] }) {
    const [filter, setFilter] = useState('all');
    const [query, setQuery] = useState('');

    const counts = useMemo(() => {
        const c: Record<string, number> = { all: bookings.length };
        bookings.forEach((b) => { const s = b.status || 'pending'; c[s] = (c[s] || 0) + 1; });
        return c;
    }, [bookings]);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return bookings.filter((b) => {
            if (filter !== 'all' && (b.status || 'pending') !== filter) return false;
            if (!q) return true;
            return [bookingRef(b), b.phone, b.name, b.email, b.pickup_location, b.destination, b.vehicle, b.flight_number, b.driver_name, b.tags]
                .some((v) => v?.toLowerCase().includes(q));
        });
    }, [bookings, filter, query]);

    return (
        <div className="space-y-4">
            <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
                <div className="flex flex-wrap gap-2">
                    {FILTERS.filter((f) => f.value === 'all' || counts[f.value]).map((f) => (
                        <button key={f.value} onClick={() => setFilter(f.value)}
                            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${filter === f.value ? 'bg-luxury-black text-white border-luxury-black' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'}`}>
                            {f.label} <span className="ml-1 opacity-60">{counts[f.value] || 0}</span>
                        </button>
                    ))}
                </div>
                <div className="relative lg:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search ref, name, phone, route, driver..."
                        className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-1 focus:ring-luxury-gold focus:border-luxury-gold" />
                </div>
            </div>

            {visible.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-500">
                    <Car className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                    {bookings.length === 0 ? 'No bookings yet.' : 'No bookings match this filter.'}
                </div>
            ) : (
                <div className="grid gap-3">
                    {visible.map((b) => {
                        const s = statusInfo(b.status);
                        const t = bookingTotals(b);
                        const digits = phoneDigits(b.phone);
                        return (
                            <div key={b.id} className={`group relative bg-white rounded-xl border shadow-sm hover:shadow-md transition-shadow ${s.value === 'pending' ? 'border-l-4 border-l-yellow-400 border-gray-200' : 'border-gray-200'}`}>
                                <Link href={`/admin/bookings/${b.id}`} className="absolute inset-0 rounded-xl" aria-label={`Open booking ${bookingRef(b)}`} />
                                <div className="p-4 md:p-5 flex flex-col lg:flex-row lg:items-center gap-4">
                                    <div className="flex-1 min-w-0 space-y-1.5">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-bold text-gray-900">{bookingRef(b)}</span>
                                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${s.cls}`}>{s.label}</span>
                                            {b.payment_status === 'paid' && <span className="px-2 py-0.5 rounded-full text-[11px] font-bold uppercase bg-green-50 text-green-700 border border-green-200">Paid</span>}
                                            {tagList(b.tags).map((tag) => <span key={tag} className="px-2 py-0.5 rounded text-[11px] font-semibold bg-luxury-gold/15 text-yellow-900">{tag}</span>)}
                                        </div>
                                        <div className="font-medium text-gray-900 truncate">{b.pickup_location || '?'} → {b.destination || '?'}</div>
                                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
                                            <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-luxury-gold" />{formatTripDate(b.date, b.time) || 'No date'}</span>
                                            <span className="flex items-center gap-1.5"><Car className="w-4 h-4 text-luxury-gold" />{b.vehicle || 'Any'}</span>
                                            <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-luxury-gold" />{b.passengers || '?'} pax</span>
                                            {b.driver_name && <span className="flex items-center gap-1.5"><Truck className="w-4 h-4 text-luxury-gold" />{b.driver_name}</span>}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4 lg:w-[360px] shrink-0">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-1.5 font-medium text-gray-900 truncate"><User className="w-4 h-4 text-gray-400 shrink-0" />{b.name || 'Unnamed'}</div>
                                            <div className="flex items-center gap-1.5 text-sm text-gray-600"><Phone className="w-4 h-4 text-gray-400 shrink-0" />{b.phone || 'No phone'}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-bold text-gray-900">{t.hasPrice ? formatMoney(t.total, b.currency || 'SAR') : <span className="text-xs font-medium text-orange-600">Not quoted</span>}</div>
                                            <div className="text-[11px] text-gray-400">{new Date(b.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</div>
                                        </div>
                                        {digits && (
                                            <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer" className="relative z-10 p-2 rounded-lg bg-[#25D366] text-white hover:bg-[#1ebe5a]" aria-label="WhatsApp customer">
                                                <FaWhatsapp className="w-4 h-4" />
                                            </a>
                                        )}
                                        <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-gray-600" />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
