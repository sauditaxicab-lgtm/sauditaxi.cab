import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import { BUSINESS_CONFIG } from '@/lib/constants';
import { type AdminBooking, bookingRef, bookingTotals, formatMoney, formatTripDate, tripTypeLabel, driverUrl } from '@/lib/booking-admin';
import PrintButton from '@/components/trip/PrintButton';

export const revalidate = 0;
export const metadata: Metadata = { title: { absolute: 'Driver Handover Sheet' }, robots: { index: false, follow: false } };

export default async function HandoverSheet({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/admin/login');

    const { data } = await supabase.from('bookings').select('*').eq('id', id).single();
    if (!data) notFound();
    const b = data as AdminBooking;
    const t = bookingTotals(b);
    const collect = b.payment_method === 'Cash to Driver' && b.payment_status !== 'paid' && t.balance > 0;

    const Row = ({ k, v }: { k: string; v?: string | null }) => (v ? <tr className="border-b border-zinc-200"><th className="text-left py-2 pr-4 w-44 text-zinc-500 font-medium align-top">{k}</th><td className="py-2 font-medium">{v}</td></tr> : null);

    return (
        <main className="min-h-screen bg-zinc-100 p-4 md:p-10 print:bg-white print:p-0 text-zinc-900">
            <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow print:shadow-none print:rounded-none">
                <div className="flex justify-between items-start border-b-2 border-black pb-4 mb-6">
                    <div>
                        <div className="text-2xl font-bold">Driver Handover Sheet</div>
                        <div className="text-zinc-500 text-sm">{BUSINESS_CONFIG.NAME} · {BUSINESS_CONFIG.PHONE_DISPLAY}</div>
                    </div>
                    <div className="text-right">
                        <div className="text-xl font-bold">{bookingRef(b)}</div>
                        <div className="text-sm">{tripTypeLabel(b.trip_type)}</div>
                    </div>
                </div>

                <table className="w-full text-sm mb-6"><tbody>
                    <Row k="Pickup date & time" v={formatTripDate(b.date, b.time)} />
                    <Row k="Pickup" v={b.pickup_location} />
                    <Row k="Destination" v={b.destination} />
                    {(b.legs || []).map((l, i) => <Row key={i} k={`Leg ${i + 2}`} v={`${l.pickup} → ${l.destination} ${formatTripDate(l.date, l.time)}`} />)}
                    <Row k="Stops" v={(b.stops || []).join(', ')} />
                    <Row k="Flight" v={b.flight_number} />
                    <Row k="Return" v={b.round_trip ? formatTripDate(b.return_date, b.return_time) || 'TBC' : null} />
                    <Row k="Trip end date" v={b.end_date ? formatTripDate(b.end_date) : null} />
                    <Row k="Distance / duration" v={[b.distance_km && `${b.distance_km} km`, b.duration].filter(Boolean).join(' · ')} />
                </tbody></table>

                <h2 className="font-bold mb-2">Customer</h2>
                <table className="w-full text-sm mb-6"><tbody>
                    <Row k="Name" v={b.name} />
                    <Row k="Phone" v={b.phone} />
                    <Row k="Nationality" v={b.nationality} />
                    <Row k="Passengers / bags" v={`${b.passengers || '?'} passengers · ${b.luggage || 0} bags`} />
                </tbody></table>

                <h2 className="font-bold mb-2">Vehicle & driver</h2>
                <table className="w-full text-sm mb-6"><tbody>
                    <Row k="Vehicle" v={b.actual_vehicle || b.vehicle} />
                    <Row k="Plate" v={b.vehicle_plate} />
                    <Row k="Driver" v={[b.driver_name, b.driver_phone].filter(Boolean).join(' · ')} />
                </tbody></table>

                <div className={`rounded-lg p-4 mb-6 text-lg font-bold border-2 ${collect ? 'border-black' : 'border-zinc-300 text-zinc-500'}`}>
                    {collect ? `COLLECT CASH: ${formatMoney(t.balance, b.currency || 'SAR')}` : 'PAID – DO NOT COLLECT PAYMENT'}
                </div>

                {b.notes && (<><h2 className="font-bold mb-2">Special requests</h2><p className="text-sm whitespace-pre-wrap mb-6 border border-zinc-200 rounded p-3">{b.notes}</p></>)}

                <div className="grid grid-cols-3 gap-4 text-sm mt-8">
                    {['Arrived at pickup', 'Trip started', 'Trip completed'].map((s) => (
                        <div key={s}><div className="border-b border-zinc-400 h-8" /><div className="text-zinc-500 mt-1">{s} (time)</div></div>
                    ))}
                </div>
                <p className="text-xs text-zinc-400 mt-8 break-all">Driver trip page: {driverUrl(b)}</p>
                <div className="mt-6 print:hidden"><PrintButton /></div>
            </div>
        </main>
    );
}
