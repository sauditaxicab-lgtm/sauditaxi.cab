'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
    ArrowLeft, Copy, Repeat, Pencil, X, Save, Loader2, Plus, Trash2, Mail, AlertTriangle, BellRing,
} from 'lucide-react';
import {
    type AdminBooking, type BookingPatch, type Driver, type TripLeg, type VehicleOption,
    BOOKING_STATUSES, TRIP_TYPES, VEHICLE_TYPES, CURRENCIES, PAYMENT_STATUSES, PAYMENT_METHODS, ZIYARAT_SITES, VAT_RATE,
    statusInfo, tripTypeLabel, bookingRef, bookingTotals, formatMoney, formatTripDate, formatTime, tagList, emailSuggestion,
} from '@/lib/booking-admin';
import { updateBooking, setBookingStatus, sendStatusEmail, duplicateBooking } from '@/actions/admin-bookings';
import BookingActionsPanel from '@/components/admin/booking/BookingActionsPanel';

// ------------------------------------------------------------ small building blocks

const inputCls = 'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-black placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-luxury-gold focus:border-luxury-gold';

function Card({ title, children, className = '', action }: { title: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
    return (
        <section className={`bg-white rounded-xl border border-gray-200 p-5 ${className}`}>
            <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900">{title}</h2>
                {action}
            </div>
            {children}
        </section>
    );
}

function Item({ label, children, wide = false, hint }: { label: string; children: React.ReactNode; wide?: boolean; hint?: string }) {
    return (
        <div className={wide ? 'sm:col-span-2' : ''}>
            <div className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">{label}</div>
            <div className="text-sm text-gray-900 break-words">{children}</div>
            {hint && <div className="text-xs text-gray-400 mt-1">{hint}</div>}
        </div>
    );
}

const dash = (v: unknown) => (v === null || v === undefined || v === '' ? <span className="text-gray-400">—</span> : String(v));

// ------------------------------------------------------------ main

export default function BookingDetail({ booking, drivers, startEditing = false }: { booking: AdminBooking; drivers: Driver[]; startEditing?: boolean }) {
    const router = useRouter();
    const [editing, setEditing] = useState(startEditing);
    const [form, setForm] = useState<AdminBooking>(booking);
    const [saving, setSaving] = useState(false);
    const [statusBusy, setStatusBusy] = useState(false);
    const [notify, setNotify] = useState(true);

    const b = editing ? form : booking;
    const cur = b.currency || 'SAR';
    const totals = bookingTotals(b);
    const emailFix = emailSuggestion(b.email);
    const status = statusInfo(booking.status);

    const set = <K extends keyof AdminBooking>(key: K, value: AdminBooking[K]) => setForm((f) => ({ ...f, [key]: value }));
    const txt = (key: keyof AdminBooking, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
        <input className={inputCls} value={(form[key] as string | number | null) ?? ''} onChange={(e) => set(key, e.target.value as never)} {...props} />
    );
    const select = (key: keyof AdminBooking, options: { value: string; label: string }[]) => (
        <select className={inputCls} value={(form[key] as string | null) ?? ''} onChange={(e) => set(key, e.target.value as never)}>
            {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
    );

    const startEdit = () => { setForm(booking); setEditing(true); };
    const cancelEdit = () => { setForm(booking); setEditing(false); };

    const save = async () => {
        setSaving(true);
        const patch: BookingPatch = { ...form };
        const res = await updateBooking(booking.id, patch);
        setSaving(false);
        if (!res.success) return toast.error(res.error);
        toast.success('Booking saved');
        setEditing(false);
        router.refresh();
    };

    const changeStatus = async (value: string) => {
        if (value === booking.status) return;
        setStatusBusy(true);
        const res = await setBookingStatus(booking.id, value, notify && !!booking.email);
        setStatusBusy(false);
        if (!res.success) return toast.error(res.error);
        toast.success(`Status: ${statusInfo(value).label}${res.emailed ? ' · customer emailed' : ''}`);
        router.refresh();
    };

    const resend = async () => {
        setStatusBusy(true);
        const res = await sendStatusEmail(booking.id);
        setStatusBusy(false);
        if (!res.success) return toast.error(res.error);
        toast.success('Notification sent');
        router.refresh();
    };

    const duplicate = async (mode: 'again' | 'return') => {
        const res = await duplicateBooking(booking.id, mode);
        if (!res.success) return toast.error(res.error);
        toast.success(mode === 'return' ? 'Return trip created' : 'New booking created');
        router.push(`/admin/bookings/${res.id}?edit=1`);
    };

    const assignDriver = (id: string) => {
        const d = drivers.find((x) => x.id === id);
        if (!d) return;
        setForm((f) => ({ ...f, driver_name: d.name, driver_phone: d.phone, vehicle_plate: d.plate, actual_vehicle: f.actual_vehicle || d.vehicle }));
    };

    // ----- list editors
    const legs = form.legs || [];
    const setLeg = (i: number, patch: Partial<TripLeg>) => set('legs', legs.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
    const stops = form.stops || [];
    const options = form.vehicle_options || [];
    const setOption = (i: number, patch: Partial<VehicleOption>) => set('vehicle_options', options.map((o, idx) => (idx === i ? { ...o, ...patch } : o)));

    const activity = useMemo(() => [...(booking.activity || [])].reverse(), [booking.activity]);

    return (
        <div className="space-y-6 pb-24">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                    <Link href="/admin/bookings" className="p-2 hover:bg-gray-200 rounded-full shrink-0" aria-label="Back to bookings"><ArrowLeft className="w-5 h-5" /></Link>
                    <div className="min-w-0">
                        <h1 className="text-2xl font-bold font-serif text-gray-900">Booking {bookingRef(booking)}</h1>
                        <p className="text-xs text-gray-400 truncate">ID: {booking.id} · received {new Date(booking.created_at).toLocaleString('en-GB')}</p>
                    </div>
                </div>
                <div className="flex flex-wrap gap-2">
                    {!editing ? (
                        <>
                            <button onClick={() => duplicate('again')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium hover:bg-gray-50"><Copy className="w-4 h-4" /> Book Again</button>
                            <button onClick={() => duplicate('return')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium hover:bg-gray-50"><Repeat className="w-4 h-4" /> Return Trip</button>
                            <button onClick={startEdit} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-luxury-black text-white text-sm font-semibold hover:bg-black/80"><Pencil className="w-4 h-4" /> Edit Details</button>
                        </>
                    ) : (
                        <>
                            <button onClick={cancelEdit} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium hover:bg-gray-50"><X className="w-4 h-4" /> Cancel</button>
                            <button onClick={save} disabled={saving} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-luxury-gold text-black text-sm font-bold hover:bg-luxury-gold/90">
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div className="grid xl:grid-cols-[1fr_340px] gap-6 items-start">
                <div className="space-y-6 min-w-0">
                    {/* Status */}
                    <Card title="Current Status" action={<span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${status.cls}`}>{status.label}</span>}>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                            <select className={`${inputCls} sm:w-56`} value={booking.status || 'pending'} disabled={statusBusy} onChange={(e) => changeStatus(e.target.value)}>
                                {BOOKING_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                            </select>
                            <label className="flex items-center gap-2 text-sm text-gray-600">
                                <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} disabled={!booking.email} />
                                Email customer on change
                            </label>
                            {statusBusy && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
                            {booking.email && (
                                <button onClick={resend} disabled={statusBusy} className="sm:ml-auto inline-flex items-center gap-1.5 text-sm text-gray-700 hover:text-luxury-gold"><BellRing className="w-4 h-4" /> Resend Notification</button>
                            )}
                        </div>
                        {booking.quote_response === 'accepted' && <p className="mt-3 text-sm text-green-700">✓ Customer accepted the quote online.</p>}
                    </Card>

                    {/* Customer */}
                    <Card title="Customer Information">
                        <div className="grid sm:grid-cols-2 gap-4">
                            <Item label="Booking Type">
                                {editing ? select('booking_type', [{ value: 'passenger', label: 'Passenger Transfer' }, { value: 'delivery', label: 'Delivery' }])
                                    : b.booking_type === 'delivery' ? 'Delivery' : 'Passenger Transfer'}
                            </Item>
                            <Item label="Full Name">{editing ? txt('name', { placeholder: 'Customer name' }) : dash(b.name)}</Item>
                            <Item label="Phone Number">{editing ? txt('phone', { placeholder: '+966 5x xxx xxxx', inputMode: 'tel' }) : b.phone ? <a href={`tel:${b.phone}`} className="hover:text-luxury-gold">{b.phone}</a> : dash(null)}</Item>
                            <Item label="Email Address">
                                {editing ? txt('email', { type: 'email', placeholder: 'name@example.com' }) : b.email ? <a href={`mailto:${b.email}`} className="hover:text-luxury-gold">{b.email}</a> : dash(null)}
                                {emailFix && (
                                    <div className="mt-1 flex items-center gap-1.5 text-xs text-orange-600">
                                        <AlertTriangle className="w-3.5 h-3.5" />
                                        {emailFix === 'invalid' ? 'This email looks invalid.' : <>Did you mean <strong>{emailFix}</strong>?{editing && <button type="button" onClick={() => set('email', emailFix)} className="underline ml-1">Fix</button>}</>}
                                    </div>
                                )}
                            </Item>
                            <Item label="Passenger Nationality (border crossings)">{editing ? txt('nationality', { placeholder: 'e.g. Pakistani' }) : dash(b.nationality)}</Item>
                            <Item label="CC Emails (comma separated)">{editing ? txt('cc_emails', { placeholder: 'agent@company.com' }) : dash(b.cc_emails)}</Item>
                        </div>
                    </Card>

                    {/* Trip */}
                    <Card title="Trip Information">
                        <div className="grid sm:grid-cols-2 gap-4">
                            <Item label="Pickup Location">{editing ? txt('pickup_location') : dash(b.pickup_location)}</Item>
                            <Item label="Destination">{editing ? txt('destination') : dash(b.destination)}</Item>

                            {(editing || legs.length > 0 || (booking.legs || []).length > 0) && (
                                <Item label="Additional Itinerary Legs" wide hint={editing ? 'For multi-day trips with several pickups. Pickup/Destination above stay as the first leg.' : undefined}>
                                    {editing ? (
                                        <div className="space-y-2">
                                            {legs.map((l, i) => (
                                                <div key={i} className="grid grid-cols-2 sm:grid-cols-[1fr_1fr_130px_100px_36px] gap-2 items-center">
                                                    <input className={inputCls} placeholder="Pickup" value={l.pickup} onChange={(e) => setLeg(i, { pickup: e.target.value })} />
                                                    <input className={inputCls} placeholder="Destination" value={l.destination} onChange={(e) => setLeg(i, { destination: e.target.value })} />
                                                    <input className={inputCls} type="date" value={l.date} onChange={(e) => setLeg(i, { date: e.target.value })} />
                                                    <input className={inputCls} type="time" value={l.time} onChange={(e) => setLeg(i, { time: e.target.value })} />
                                                    <button type="button" onClick={() => set('legs', legs.filter((_, idx) => idx !== i))} className="h-9 w-9 flex items-center justify-center text-red-500 hover:bg-red-50 rounded-md" aria-label="Remove leg"><Trash2 className="w-4 h-4" /></button>
                                                </div>
                                            ))}
                                            <button type="button" onClick={() => set('legs', [...legs, { pickup: form.destination || '', destination: '', date: '', time: '' }])} className="inline-flex items-center gap-1 text-sm text-luxury-gold font-semibold"><Plus className="w-4 h-4" /> Add Leg</button>
                                        </div>
                                    ) : (
                                        <ol className="list-decimal pl-5 space-y-1">{(b.legs || []).map((l, i) => <li key={i}>{l.pickup} → {l.destination} <span className="text-gray-500">{formatTripDate(l.date, l.time)}</span></li>)}</ol>
                                    )}
                                </Item>
                            )}

                            {(editing || (b.stops || []).length > 0) && (
                                <Item label="Additional Stops / Ziyarat Sites" wide hint={editing ? 'Named stops within this trip, shown on the quotation and invoice.' : undefined}>
                                    {editing ? (
                                        <div className="space-y-3">
                                            <div className="flex flex-wrap gap-2">
                                                {stops.map((s, i) => (
                                                    <span key={i} className="inline-flex items-center gap-1 pl-3 pr-1 py-1 rounded-full bg-gray-100 text-sm">
                                                        {s}<button type="button" onClick={() => set('stops', stops.filter((_, idx) => idx !== i))} className="p-0.5 rounded-full hover:bg-gray-200" aria-label={`Remove ${s}`}><X className="w-3 h-3" /></button>
                                                    </span>
                                                ))}
                                                <input className={`${inputCls} w-48`} placeholder="Type a stop + Enter"
                                                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); const v = e.currentTarget.value.trim(); if (v) { set('stops', [...stops, v]); e.currentTarget.value = ''; } } }} />
                                            </div>
                                            {Object.entries(ZIYARAT_SITES).map(([city, sites]) => (
                                                <div key={city} className="flex flex-wrap items-center gap-1.5">
                                                    <span className="text-xs font-semibold text-gray-500 w-16">{city}</span>
                                                    {sites.filter((s) => !stops.includes(s)).map((s) => (
                                                        <button key={s} type="button" onClick={() => set('stops', [...stops, s])} className="px-2 py-0.5 rounded-full border border-dashed border-gray-300 text-xs text-gray-600 hover:border-luxury-gold hover:text-black">+ {s}</button>
                                                    ))}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="flex flex-wrap gap-1.5">{(b.stops || []).map((s) => <span key={s} className="px-2.5 py-0.5 rounded-full bg-gray-100 text-xs">{s}</span>)}</div>
                                    )}
                                </Item>
                            )}

                            <Item label="Distance (km)">{editing ? txt('distance_km', { placeholder: 'e.g. 95', inputMode: 'decimal' }) : dash(b.distance_km)}</Item>
                            <Item label="Est. Duration">{editing ? txt('duration', { placeholder: 'e.g. 1 hr 15 min' }) : dash(b.duration)}</Item>
                            <Item label="Date">{editing ? txt('date', { type: 'date' }) : dash(formatTripDate(b.date))}</Item>
                            <Item label="Time">{editing ? txt('time', { type: 'time' }) : dash(formatTime(b.time))}</Item>
                            <Item label="Trip Type">{editing ? select('trip_type', TRIP_TYPES) : tripTypeLabel(b.trip_type)}</Item>
                            <Item label="Trip End Date (multi-day)">{editing ? txt('end_date', { type: 'date' }) : b.end_date ? formatTripDate(b.end_date) : <span className="text-gray-400">Single day trip</span>}</Item>
                            <Item label="Flight Number">{editing ? txt('flight_number', { placeholder: 'e.g. EK803' }) : dash(b.flight_number)}</Item>
                            <Item label="Round Trip?">
                                {editing ? (
                                    <label className="flex items-center gap-2 h-9"><input type="checkbox" checked={!!form.round_trip} onChange={(e) => set('round_trip', e.target.checked)} /> Return journey included</label>
                                ) : b.round_trip ? `RETURN · ${formatTripDate(b.return_date, b.return_time) || 'date TBC'}` : 'ONE WAY'}
                            </Item>
                            {editing && form.round_trip && (
                                <>
                                    <Item label="Return Date">{txt('return_date', { type: 'date' })}</Item>
                                    <Item label="Return Time">{txt('return_time', { type: 'time' })}</Item>
                                </>
                            )}
                        </div>
                    </Card>

                    {/* Vehicle & price */}
                    <Card title="Vehicle & Price">
                        <div className="grid sm:grid-cols-2 gap-4">
                            <Item label="Vehicle Type">
                                {editing ? (<><input className={inputCls} list="vehicle-types" value={form.vehicle || ''} onChange={(e) => set('vehicle', e.target.value)} placeholder="Choose or type" /><datalist id="vehicle-types">{VEHICLE_TYPES.map((v) => <option key={v} value={v} />)}</datalist></>) : dash(b.vehicle)}
                            </Item>
                            <Item label="Passengers / Luggage">
                                {editing ? (
                                    <div className="grid grid-cols-2 gap-2">
                                        <input className={inputCls} inputMode="numeric" placeholder="Passengers" value={form.passengers || ''} onChange={(e) => set('passengers', e.target.value)} />
                                        <input className={inputCls} inputMode="numeric" placeholder="Bags" value={form.luggage || ''} onChange={(e) => set('luggage', e.target.value)} />
                                    </div>
                                ) : `${b.passengers || '?'} people · ${b.luggage || 0} bags`}
                            </Item>
                            <Item label="Total Quote">
                                {editing ? (
                                    <div className="space-y-2">
                                        <div className="flex gap-2">
                                            <select className={`${inputCls} w-24`} value={form.currency || 'SAR'} onChange={(e) => set('currency', e.target.value)}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select>
                                            <input className={inputCls} type="number" min={0} step="any" placeholder="0" value={form.quote_total ?? ''} onChange={(e) => set('quote_total', e.target.value === '' ? null : Number(e.target.value))} />
                                        </div>
                                        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!form.add_vat} onChange={(e) => set('add_vat', e.target.checked)} /> +{VAT_RATE}% VAT</label>
                                    </div>
                                ) : totals.hasPrice ? (
                                    <div><span className="text-lg font-bold">{formatMoney(totals.total, cur)}</span>{b.add_vat && <span className="text-xs text-gray-500 ml-2">incl. {formatMoney(totals.vat, cur)} VAT</span>}</div>
                                ) : <span className="text-gray-400">Not quoted yet</span>}
                            </Item>
                            <Item label="Deposit Paid">
                                {editing ? <input className={inputCls} type="number" min={0} step="any" placeholder="0.00" value={form.deposit_paid ?? ''} onChange={(e) => set('deposit_paid', e.target.value === '' ? null : Number(e.target.value))} />
                                    : totals.deposit ? formatMoney(totals.deposit, cur) : dash(null)}
                                {totals.hasPrice && <div className="text-xs text-gray-500 mt-1">Balance due: <strong>{formatMoney(totals.balance, cur)}</strong></div>}
                            </Item>
                            <Item label="Vehicle Quotation Options" wide hint={editing ? 'Alternative vehicles for the same trip. The customer picks one on the quotation.' : undefined}>
                                {editing ? (
                                    <div className="space-y-2">
                                        {options.map((o, i) => (
                                            <div key={i} className="grid grid-cols-[1fr_130px_36px] gap-2">
                                                <input className={inputCls} list="vehicle-types" placeholder="Vehicle" value={o.vehicle} onChange={(e) => setOption(i, { vehicle: e.target.value })} />
                                                <input className={inputCls} type="number" min={0} step="any" placeholder={`Price ${cur}`} value={o.price || ''} onChange={(e) => setOption(i, { price: Number(e.target.value) })} />
                                                <button type="button" onClick={() => set('vehicle_options', options.filter((_, idx) => idx !== i))} className="h-9 w-9 flex items-center justify-center text-red-500 hover:bg-red-50 rounded-md" aria-label="Remove option"><Trash2 className="w-4 h-4" /></button>
                                            </div>
                                        ))}
                                        <button type="button" onClick={() => set('vehicle_options', [...options, { vehicle: '', price: 0 }])} className="inline-flex items-center gap-1 text-sm text-luxury-gold font-semibold"><Plus className="w-4 h-4" /> Add Vehicle Option</button>
                                    </div>
                                ) : (b.vehicle_options || []).length ? (
                                    <ul className="space-y-1">{(b.vehicle_options || []).map((o, i) => <li key={i} className="flex justify-between max-w-sm"><span>{o.vehicle}</span><span className="font-medium">{formatMoney(o.price, cur)}</span></li>)}</ul>
                                ) : dash(null)}
                            </Item>
                        </div>
                    </Card>

                    {/* Payment & driver */}
                    <div className="grid lg:grid-cols-2 gap-6">
                        <Card title="Payment">
                            <div className="grid gap-4">
                                <Item label="Payment Status">
                                    {editing ? select('payment_status', PAYMENT_STATUSES.map((p) => ({ value: p, label: p }))) : (
                                        <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${b.payment_status === 'paid' ? 'bg-green-100 text-green-800' : b.payment_status === 'partial' ? 'bg-yellow-100 text-yellow-800' : b.payment_status === 'refunded' ? 'bg-gray-100 text-gray-700' : 'bg-red-100 text-red-700'}`}>{b.payment_status || 'unpaid'}</span>
                                    )}
                                </Item>
                                <Item label="Payment Method">{editing ? select('payment_method', PAYMENT_METHODS.map((p) => ({ value: p, label: p }))) : b.payment_method || 'Cash to Driver'}</Item>
                            </div>
                        </Card>

                        <Card title="Driver">
                            <div className="grid gap-4">
                                {editing && drivers.length > 0 && (
                                    <Item label="Assign Driver">
                                        <select className={inputCls} defaultValue="" onChange={(e) => assignDriver(e.target.value)}>
                                            <option value="" disabled>Pick a saved driver…</option>
                                            {drivers.filter((d) => d.active).map((d) => <option key={d.id} value={d.id}>{d.name}{d.vehicle ? ` · ${d.vehicle}` : ''}</option>)}
                                        </select>
                                    </Item>
                                )}
                                <div className="grid grid-cols-2 gap-4">
                                    <Item label="Driver Name">{editing ? txt('driver_name') : b.driver_name || <span className="text-gray-400">Not assigned</span>}</Item>
                                    <Item label="Driver Phone">{editing ? txt('driver_phone', { inputMode: 'tel', placeholder: '+966 5XX XXX XXXX' }) : b.driver_phone ? <a href={`tel:${b.driver_phone}`}>{b.driver_phone}</a> : dash(null)}</Item>
                                    <Item label="Vehicle Plate">{editing ? txt('vehicle_plate', { placeholder: 'e.g. ABC 1234' }) : dash(b.vehicle_plate)}</Item>
                                    <Item label="Actual Vehicle Sent">{editing ? txt('actual_vehicle', { placeholder: 'e.g. Camry 2024' }) : b.actual_vehicle || <span className="text-gray-400">Matches booking</span>}</Item>
                                    <Item label="Driver Arrived">{editing ? txt('driver_arrived', { placeholder: 'e.g. 07:55' }) : b.driver_arrived || <span className="text-gray-400">Time TBD</span>}</Item>
                                    <Item label="Trip Started">{editing ? txt('trip_started', { placeholder: 'e.g. 08:05' }) : b.trip_started || <span className="text-gray-400">Time TBD</span>}</Item>
                                </div>
                                {!editing && b.trip_completed && <Item label="Trip Completed">{b.trip_completed}</Item>}
                            </div>
                        </Card>
                    </div>

                    {/* Internal */}
                    <Card title="Internal (not shown to customer)">
                        <div className="grid sm:grid-cols-2 gap-4">
                            <Item label="Profit Split">
                                {editing ? <input className={inputCls} type="number" min={0} step="any" placeholder={`Trip cost (${cur})`} value={form.trip_cost ?? ''} onChange={(e) => set('trip_cost', e.target.value === '' ? null : Number(e.target.value))} /> : null}
                                {totals.cost == null ? (
                                    <p className="text-xs text-gray-500 mt-1">Enter the trip cost (the driver can also add it from their trip link) to see the profit.</p>
                                ) : (
                                    <div className="grid grid-cols-3 gap-2 mt-1 text-center">
                                        <div className="rounded-lg bg-gray-50 p-2"><div className="text-[10px] text-gray-500 uppercase">Fare</div><div className="font-semibold text-sm">{formatMoney(totals.base, cur)}</div></div>
                                        <div className="rounded-lg bg-gray-50 p-2"><div className="text-[10px] text-gray-500 uppercase">Cost</div><div className="font-semibold text-sm">{formatMoney(totals.cost, cur)}</div></div>
                                        <div className={`rounded-lg p-2 ${totals.profit! >= 0 ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'}`}><div className="text-[10px] uppercase">Profit{totals.margin != null ? ` ${totals.margin}%` : ''}</div><div className="font-bold text-sm">{formatMoney(totals.profit, cur)}</div></div>
                                    </div>
                                )}
                            </Item>
                            <Item label="Internal Management Tags">
                                {editing ? txt('tags', { placeholder: 'VIP, Urgent, Recurring' }) : tagList(b.tags).length ? (
                                    <div className="flex flex-wrap gap-1.5">{tagList(b.tags).map((t) => <span key={t} className="px-2 py-0.5 rounded bg-luxury-gold/15 text-xs font-semibold text-yellow-900">{t}</span>)}</div>
                                ) : <span className="text-gray-400">No tags</span>}
                            </Item>
                            <Item label="Special Requests / Notes (customer)" wide>
                                {editing ? <textarea rows={3} className={inputCls} value={form.notes || ''} onChange={(e) => set('notes', e.target.value)} /> : <span className="whitespace-pre-wrap">{dash(b.notes)}</span>}
                            </Item>
                            <Item label="Internal Admin Notes (private)" wide>
                                {editing ? <textarea rows={4} className={inputCls} value={form.admin_notes || ''} onChange={(e) => set('admin_notes', e.target.value)} /> : <span className="whitespace-pre-wrap">{dash(b.admin_notes)}</span>}
                            </Item>
                        </div>
                    </Card>

                    {/* Activity */}
                    <Card title="Email & Activity Log">
                        {activity.length === 0 ? <p className="text-sm text-gray-400">No activity yet.</p> : (
                            <ul className="space-y-1.5 text-sm max-h-72 overflow-y-auto">
                                {activity.map((a, i) => (
                                    <li key={i} className="flex gap-3">
                                        <span className="text-gray-400 text-xs whitespace-nowrap pt-0.5">[{new Date(a.at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}]</span>
                                        <span className="text-gray-700">{a.text}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                        {!booking.email && <p className="mt-3 text-xs text-gray-500 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Add the customer email to send emails from here.</p>}
                    </Card>
                </div>

                <BookingActionsPanel booking={booking} disabled={editing} />
            </div>

            {editing && (
                <div className="fixed bottom-0 left-0 md:left-64 right-0 z-30 bg-white/95 backdrop-blur border-t border-gray-200 px-4 md:px-8 py-3 flex items-center justify-end gap-3">
                    <span className="text-sm text-gray-500 mr-auto">Editing booking {bookingRef(booking)}</span>
                    <button onClick={cancelEdit} className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Cancel</button>
                    <button onClick={save} disabled={saving} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-luxury-gold text-black text-sm font-bold hover:bg-luxury-gold/90">
                        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Changes
                    </button>
                </div>
            )}
        </div>
    );
}
