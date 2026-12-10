import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MapPin, Calendar, Phone, Users, Plane, Car, StickyNote } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { createClient } from '@/utils/supabase/server';
import { BUSINESS_CONFIG } from '@/lib/constants';
import { type AdminBooking, bookingRef, formatMoney, formatTripDate, phoneDigits, tripTypeLabel } from '@/lib/booking-admin';
import DriverTripActions from '@/components/trip/DriverTripActions';

export const revalidate = 0;
export const metadata: Metadata = { title: { absolute: 'Driver Trip | Saudi Taxi' }, robots: { index: false, follow: false } };

type DriverTrip = AdminBooking & { balance_due: number };

export default async function DriverTripPage({ params }: { params: Promise<{ token: string }> }) {
    const { token } = await params;
    const supabase = await createClient();
    const { data } = await supabase.rpc('get_driver_trip', { p_driver_token: token });
    if (!data) notFound();
    const b = data as DriverTrip;
    const mapsUrl = (q?: string | null) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q || '')}`;

    return (
        <main className="min-h-screen bg-zinc-100 text-zinc-900 pb-10">
            <header className="bg-luxury-black text-white px-5 py-4">
                <div className="text-luxury-gold font-bold">{BUSINESS_CONFIG.NAME} · Driver</div>
                <div className="text-lg font-semibold">Trip {bookingRef(b)}</div>
                <div className="text-white/60 text-sm">{tripTypeLabel(b.trip_type)}{b.driver_name ? ` · ${b.driver_name}` : ''}</div>
            </header>

            <div className="max-w-lg mx-auto p-4 space-y-4">
                {b.status === 'cancelled' && <div className="rounded-lg bg-red-100 text-red-800 p-3 font-semibold">This trip has been CANCELLED.</div>}

                <section className="bg-white rounded-xl p-4 space-y-3">
                    <div className="flex items-start gap-2"><Calendar className="w-5 h-5 text-luxury-gold shrink-0" /><div className="font-semibold text-lg">{formatTripDate(b.date, b.time) || 'Date TBC'}</div></div>
                    <a href={mapsUrl(b.pickup_location)} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2"><MapPin className="w-5 h-5 text-green-600 shrink-0" /><div><div className="text-xs text-zinc-500">PICKUP (tap for map)</div><div className="font-medium underline">{b.pickup_location}</div></div></a>
                    <a href={mapsUrl(b.destination)} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2"><MapPin className="w-5 h-5 text-red-600 shrink-0" /><div><div className="text-xs text-zinc-500">DROP-OFF</div><div className="font-medium underline">{b.destination}</div></div></a>
                    {(b.legs || []).map((l, i) => <div key={i} className="text-sm pl-7">Leg {i + 2}: {l.pickup} → {l.destination} · {formatTripDate(l.date, l.time)}</div>)}
                    {(b.stops || []).length > 0 && <div className="text-sm pl-7">Stops: {(b.stops || []).join(', ')}</div>}
                    {b.round_trip && <div className="text-sm pl-7">Return: {formatTripDate(b.return_date, b.return_time) || 'TBC'}</div>}
                    {b.flight_number && <div className="flex items-center gap-2 text-sm"><Plane className="w-5 h-5 text-luxury-gold" />Flight {b.flight_number}</div>}
                </section>

                <section className="bg-white rounded-xl p-4 space-y-2">
                    <div className="font-semibold">{b.name || 'Customer'}</div>
                    <div className="text-sm text-zinc-600 flex items-center gap-2"><Users className="w-4 h-4" />{b.passengers || '?'} passengers · {b.luggage || 0} bags{b.nationality ? ` · ${b.nationality}` : ''}</div>
                    <div className="text-sm text-zinc-600 flex items-center gap-2"><Car className="w-4 h-4" />{b.vehicle}{b.vehicle_plate ? ` · ${b.vehicle_plate}` : ''}</div>
                    {b.phone && (
                        <div className="grid grid-cols-2 gap-2 pt-2">
                            <a href={`tel:${b.phone}`} className="h-11 inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-300 font-semibold"><Phone className="w-4 h-4" /> Call</a>
                            <a href={`https://wa.me/${phoneDigits(b.phone)}`} target="_blank" rel="noopener noreferrer" className="h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-[#25D366] text-white font-semibold"><FaWhatsapp className="w-4 h-4" /> WhatsApp</a>
                        </div>
                    )}
                </section>

                <section className={`rounded-xl p-4 font-bold text-lg ${Number(b.balance_due) > 0 ? 'bg-yellow-100 text-yellow-900' : 'bg-green-100 text-green-800'}`}>
                    {Number(b.balance_due) > 0 ? `Collect cash: ${formatMoney(b.balance_due, b.currency || 'SAR')}` : 'Paid – do not collect payment'}
                </section>

                {b.notes && <section className="bg-white rounded-xl p-4 text-sm flex gap-2"><StickyNote className="w-4 h-4 text-luxury-gold shrink-0 mt-0.5" /><span className="whitespace-pre-wrap">{b.notes}</span></section>}

                <DriverTripActions token={token} arrived={b.driver_arrived} started={b.trip_started} completed={b.trip_completed} cost={b.trip_cost} cancelled={b.status === 'cancelled'} />

                <a href={`tel:${BUSINESS_CONFIG.PHONE}`} className="block text-center text-sm text-zinc-500 underline">Problem? Call the office {BUSINESS_CONFIG.PHONE_DISPLAY}</a>
            </div>
        </main>
    );
}
