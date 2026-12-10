'use client';

import { useMemo, useState } from 'react';
import { Car, Calendar, Phone, Search, Users, Briefcase, Clock, Plane, StickyNote, User } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import BookingActions from '@/components/admin/BookingActions';
import StatusBadge, { formatDate, formatDateTime } from '@/components/admin/StatusBadge';

export interface Booking {
    id: string;
    status: string | null;
    phone: string | null;
    passengers: string | null;
    luggage: string | null;
    pickup_location: string | null;
    destination: string | null;
    date: string | null;
    vehicle: string | null;
    created_at: string;
    // Optional columns (see supabase/admin_booking_columns.sql)
    name?: string | null;
    time?: string | null;
    flight_number?: string | null;
    service_type?: string | null;
    notes?: string | null;
}

const FILTERS = ['all', 'pending', 'confirmed', 'cancelled'] as const;

export default function BookingsTable({ bookings }: { bookings: Booking[] }) {
    const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all');
    const [query, setQuery] = useState('');

    const counts = useMemo(() => {
        const c: Record<string, number> = { all: bookings.length, pending: 0, confirmed: 0, cancelled: 0 };
        bookings.forEach((b) => { c[b.status || 'pending'] = (c[b.status || 'pending'] || 0) + 1; });
        return c;
    }, [bookings]);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return bookings.filter((b) => {
            if (filter !== 'all' && (b.status || 'pending') !== filter) return false;
            if (!q) return true;
            return [b.phone, b.name, b.pickup_location, b.destination, b.vehicle, b.flight_number]
                .some((v) => v?.toLowerCase().includes(q));
        });
    }, [bookings, filter, query]);

    return (
        <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
                <div className="flex flex-wrap gap-2">
                    {FILTERS.map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-3 py-1.5 rounded-full text-sm font-medium capitalize border transition-colors ${filter === f
                                ? 'bg-luxury-black text-white border-luxury-black'
                                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'}`}
                        >
                            {f} <span className="ml-1 opacity-60">{counts[f] || 0}</span>
                        </button>
                    ))}
                </div>
                <div className="relative md:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search phone, name, location..."
                        className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-1 focus:ring-luxury-gold focus:border-luxury-gold"
                    />
                </div>
            </div>

            {visible.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-500">
                    <Car className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                    {bookings.length === 0 ? 'No bookings yet.' : 'No bookings match this filter.'}
                </div>
            ) : (
                <div className="grid gap-4">
                    {visible.map((b) => {
                        const phoneDigits = (b.phone || '').replace(/[^\d]/g, '');
                        return (
                            <div key={b.id} className={`bg-white rounded-xl border shadow-sm p-5 ${(b.status || 'pending') === 'pending' ? 'border-l-4 border-l-yellow-400 border-gray-200' : 'border-gray-200'}`}>
                                <div className="flex flex-col lg:flex-row lg:items-start gap-5">
                                    {/* Trip */}
                                    <div className="flex-1 min-w-0 space-y-2">
                                        <div className="flex items-center gap-3 flex-wrap">
                                            <StatusBadge status={b.status} />
                                            <span className="text-xs text-gray-400">Received {formatDateTime(b.created_at)}</span>
                                        </div>
                                        <div className="text-gray-900">
                                            <div className="flex gap-2"><span className="w-12 shrink-0 text-xs font-semibold text-gray-400 uppercase pt-0.5">From</span><span className="font-medium break-words">{b.pickup_location || '—'}</span></div>
                                            <div className="flex gap-2"><span className="w-12 shrink-0 text-xs font-semibold text-gray-400 uppercase pt-0.5">To</span><span className="font-medium break-words">{b.destination || '—'}</span></div>
                                        </div>
                                        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-600 pt-1">
                                            <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-luxury-gold" />{formatDate(b.date) || 'No date'}</span>
                                            {b.time && <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-luxury-gold" />{b.time}</span>}
                                            <span className="flex items-center gap-1.5"><Car className="w-4 h-4 text-luxury-gold" />{b.vehicle || 'Any'}</span>
                                            <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-luxury-gold" />{b.passengers || '?'} pax</span>
                                            {b.luggage && <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4 text-luxury-gold" />{b.luggage} bags</span>}
                                            {b.flight_number && <span className="flex items-center gap-1.5"><Plane className="w-4 h-4 text-luxury-gold" />{b.flight_number}</span>}
                                            {b.service_type && <span className="px-2 py-0.5 rounded bg-gray-100 text-xs font-medium text-gray-700">{b.service_type}</span>}
                                        </div>
                                        {b.notes && (
                                            <p className="flex gap-1.5 text-sm text-gray-600 bg-gray-50 rounded-lg p-3"><StickyNote className="w-4 h-4 text-luxury-gold shrink-0 mt-0.5" />{b.notes}</p>
                                        )}
                                    </div>

                                    {/* Customer + actions */}
                                    <div className="lg:w-72 shrink-0 space-y-3 lg:border-l lg:pl-5 border-gray-100">
                                        <div>
                                            {b.name && <div className="flex items-center gap-1.5 font-medium text-gray-900"><User className="w-4 h-4 text-gray-400" />{b.name}</div>}
                                            <div className="flex items-center gap-1.5 font-medium text-gray-900"><Phone className="w-4 h-4 text-gray-400" />{b.phone || 'No phone'}</div>
                                        </div>
                                        {phoneDigits && (
                                            <div className="flex gap-2">
                                                <a href={`tel:+${phoneDigits}`} className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50">
                                                    <Phone className="w-4 h-4" /> Call
                                                </a>
                                                <a href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#25D366] text-white text-sm font-medium hover:bg-[#1ebe5a]">
                                                    <FaWhatsapp className="w-4 h-4" /> WhatsApp
                                                </a>
                                            </div>
                                        )}
                                        <BookingActions id={b.id} currentStatus={b.status || 'pending'} />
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
