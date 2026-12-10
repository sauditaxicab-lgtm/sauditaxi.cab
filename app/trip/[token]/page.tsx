import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MapPin, Calendar, Car, Users, Plane, Phone } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { BUSINESS_CONFIG } from '@/lib/constants';
import {
    type AdminBooking, type DocKind, bookingRef, bookingTotals, formatMoney, formatTripDate, tripTypeLabel, VAT_RATE,
} from '@/lib/booking-admin';
import PrintButton from '@/components/trip/PrintButton';
import AcceptQuote from '@/components/trip/AcceptQuote';

export const revalidate = 0;
export const metadata: Metadata = {
    title: { absolute: `Your Booking | ${BUSINESS_CONFIG.NAME}` },
    robots: { index: false, follow: false },
};

const TITLES: Record<DocKind, string> = { quotation: 'Quotation', invoice: 'Invoice', receipt: 'Receipt' };

export default async function TripDocument({ params, searchParams }: {
    params: Promise<{ token: string }>;
    searchParams: Promise<{ doc?: string; print?: string }>;
}) {
    const { token } = await params;
    const sp = await searchParams;
    const doc: DocKind = sp.doc === 'invoice' || sp.doc === 'receipt' ? sp.doc : 'quotation';

    const supabase = await createClient();
    const { data } = await supabase.rpc('get_booking_doc', { p_token: token });
    if (!data) notFound();
    const b = data as AdminBooking;
    const t = bookingTotals(b);
    const cur = b.currency || 'SAR';
    const options = (b.vehicle_options || []).filter((o) => o.vehicle && o.price);
    const accepted = b.quote_response === 'accepted';
    const closed = b.status === 'cancelled' || b.status === 'completed';
    const issued = new Date(b.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    return (
        <main className="min-h-screen bg-zinc-100 py-8 md:py-12 px-4 print:bg-white print:p-0">
            <article className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden print:shadow-none print:rounded-none text-zinc-800">
                <header className="bg-luxury-black text-white px-6 md:px-10 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="text-2xl font-serif font-bold text-luxury-gold">{BUSINESS_CONFIG.NAME}</div>
                        <div className="text-white/60 text-sm">Private Taxi &amp; Chauffeur Service</div>
                    </div>
                    <div className="sm:text-right">
                        <div className="text-xs uppercase tracking-[0.2em] text-white/60">{TITLES[doc]}</div>
                        <div className="text-xl font-bold">{doc === 'quotation' ? 'Q' : doc === 'invoice' ? 'INV' : 'RCPT'}-{bookingRef(b).replace('ST-', '')}</div>
                        <div className="text-white/60 text-sm">{issued}</div>
                    </div>
                </header>

                <div className="px-6 md:px-10 py-8 space-y-8">
                    {doc === 'receipt' && b.payment_status !== 'paid' && (
                        <div className="rounded-lg bg-orange-50 border border-orange-200 text-orange-800 px-4 py-3 text-sm print:hidden">Payment not yet marked as fully paid. Amount received so far: {formatMoney(t.deposit, cur)}.</div>
                    )}
                    {doc === 'quotation' && accepted && (
                        <div className="rounded-lg bg-green-50 border border-green-200 text-green-800 px-4 py-3 text-sm font-medium">✓ You accepted this quote. We will send your driver details before pickup.</div>
                    )}
                    {b.status === 'cancelled' && <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">This booking has been cancelled.</div>}

                    <section className="grid sm:grid-cols-2 gap-6">
                        <div>
                            <h2 className="text-xs uppercase tracking-widest text-zinc-400 font-bold mb-2">{doc === 'quotation' ? 'Prepared for' : 'Billed to'}</h2>
                            <div className="font-semibold text-lg">{b.name || 'Valued Customer'}</div>
                            {b.phone && <div className="text-sm text-zinc-600">{b.phone}</div>}
                            {b.email && <div className="text-sm text-zinc-600">{b.email}</div>}
                        </div>
                        <div>
                            <h2 className="text-xs uppercase tracking-widest text-zinc-400 font-bold mb-2">{tripTypeLabel(b.trip_type)}</h2>
                            <ul className="space-y-1.5 text-sm">
                                <li className="flex gap-2"><MapPin className="w-4 h-4 text-luxury-gold shrink-0 mt-0.5" /><span><span className="text-zinc-500">From:</span> {b.pickup_location}</span></li>
                                <li className="flex gap-2"><MapPin className="w-4 h-4 text-luxury-gold shrink-0 mt-0.5" /><span><span className="text-zinc-500">To:</span> {b.destination}</span></li>
                                {(b.legs || []).map((l, i) => <li key={i} className="flex gap-2"><MapPin className="w-4 h-4 text-luxury-gold shrink-0 mt-0.5" /><span>{l.pickup} → {l.destination} <span className="text-zinc-500">{formatTripDate(l.date, l.time)}</span></span></li>)}
                                <li className="flex gap-2"><Calendar className="w-4 h-4 text-luxury-gold shrink-0 mt-0.5" />{formatTripDate(b.date, b.time) || 'Date to be confirmed'}{b.end_date ? ` – ${formatTripDate(b.end_date)}` : ''}</li>
                                {b.round_trip && <li className="flex gap-2"><Calendar className="w-4 h-4 text-luxury-gold shrink-0 mt-0.5" />Return: {formatTripDate(b.return_date, b.return_time) || 'TBC'}</li>}
                                {b.flight_number && <li className="flex gap-2"><Plane className="w-4 h-4 text-luxury-gold shrink-0 mt-0.5" />Flight {b.flight_number}</li>}
                                <li className="flex gap-2"><Car className="w-4 h-4 text-luxury-gold shrink-0 mt-0.5" />{b.vehicle || 'Vehicle to be confirmed'}</li>
                                <li className="flex gap-2"><Users className="w-4 h-4 text-luxury-gold shrink-0 mt-0.5" />{b.passengers || '?'} passengers · {b.luggage || 0} bags</li>
                            </ul>
                        </div>
                    </section>

                    {(b.stops || []).length > 0 && (
                        <section>
                            <h2 className="text-xs uppercase tracking-widest text-zinc-400 font-bold mb-2">Stops included</h2>
                            <div className="flex flex-wrap gap-1.5">{(b.stops || []).map((s) => <span key={s} className="px-2.5 py-1 rounded-full bg-zinc-100 text-xs">{s}</span>)}</div>
                        </section>
                    )}

                    {(b.driver_name || b.vehicle_plate) && doc !== 'quotation' && (
                        <section className="rounded-lg bg-zinc-50 border border-zinc-200 p-4 text-sm">
                            <span className="font-semibold">Your driver:</span> {b.driver_name}{b.driver_phone ? ` · ${b.driver_phone}` : ''}{b.vehicle_plate ? ` · Plate ${b.vehicle_plate}` : ''}
                        </section>
                    )}

                    <section>
                        {!t.hasPrice ? (
                            <p className="text-sm text-zinc-500">The price for this trip will be shared shortly.</p>
                        ) : (
                            <div className="flex justify-end">
                                <dl className="w-full sm:w-80 text-sm space-y-1">
                                    <div className="flex justify-between"><dt>Private transfer ({b.vehicle || 'vehicle'})</dt><dd>{formatMoney(t.base, cur)}</dd></div>
                                    {b.add_vat && <div className="flex justify-between text-zinc-600"><dt>VAT {VAT_RATE}%</dt><dd>{formatMoney(t.vat, cur)}</dd></div>}
                                    <div className="flex justify-between items-baseline pt-2 mt-2 border-t-2 border-zinc-900">
                                        <dt className="font-bold">Total</dt><dd className="text-2xl font-bold text-zinc-900">{formatMoney(t.total, cur)}</dd>
                                    </div>
                                    {doc !== 'quotation' && <div className="flex justify-between text-zinc-600"><dt>Paid{doc === 'receipt' && b.payment_method ? ` (${b.payment_method})` : ''}</dt><dd>{formatMoney(doc === 'receipt' && b.payment_status === 'paid' ? t.total : t.deposit, cur)}</dd></div>}
                                    {doc === 'invoice' && <div className="flex justify-between font-bold"><dt>Balance due</dt><dd>{formatMoney(t.balance, cur)}</dd></div>}
                                    {doc === 'invoice' && b.payment_method && <div className="text-xs text-zinc-500 text-right">Payment method: {b.payment_method}</div>}
                                </dl>
                            </div>
                        )}
                    </section>

                    {doc === 'quotation' && options.length > 0 && (
                        <section>
                            <h2 className="text-xs uppercase tracking-widest text-zinc-400 font-bold mb-2">Other vehicle options</h2>
                            <ul className="divide-y divide-zinc-100 border border-zinc-200 rounded-lg text-sm">
                                {options.map((o, i) => <li key={i} className="flex justify-between px-4 py-2.5"><span>{o.vehicle}</span><span className="font-semibold">{formatMoney(o.price, cur)}{b.add_vat ? ' + VAT' : ''}</span></li>)}
                            </ul>
                        </section>
                    )}

                    {b.notes && doc === 'quotation' && <section className="text-sm whitespace-pre-wrap rounded-lg bg-zinc-50 border border-zinc-200 p-4">{b.notes}</section>}

                    <section className="text-xs text-zinc-500 space-y-1">
                        <p>Price is per vehicle and includes fuel, driver and tolls. Free cancellation up to 24 hours before pickup.</p>
                        {doc === 'receipt' && <p>Thank you for travelling with {BUSINESS_CONFIG.NAME}.</p>}
                    </section>

                    <div className="flex flex-col sm:flex-row gap-3 print:hidden">
                        {doc === 'quotation' && t.hasPrice && !accepted && !closed && <AcceptQuote token={token} options={options} mainVehicle={b.vehicle} />}
                        <a href={`https://wa.me/${BUSINESS_CONFIG.PHONE}?text=${encodeURIComponent(`Hi, about my booking ${bookingRef(b)}`)}`} target="_blank" rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-[#25D366] text-white font-semibold hover:bg-[#1ebe5a]">WhatsApp us</a>
                        <PrintButton auto={sp.print === '1'} />
                    </div>
                </div>

                <footer className="px-6 md:px-10 py-5 bg-zinc-50 border-t border-zinc-200 text-xs text-zinc-500 flex flex-col sm:flex-row justify-between gap-2">
                    <span className="flex items-center gap-1.5"><Phone className="w-3 h-3" />{BUSINESS_CONFIG.PHONE_DISPLAY} · {BUSINESS_CONFIG.EMAIL}</span>
                    <span>{BUSINESS_CONFIG.WEBSITE_URL.replace('https://', '')}</span>
                </footer>
            </article>
        </main>
    );
}
