'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus, Trash2, Save, Loader2, Building2, User, ListPlus, X } from 'lucide-react';
import { saveInvoice } from '@/actions/invoices';
import { type InvoiceInput, type InvoiceItem, type Company, invoiceTotals, formatMoney, addDays } from '@/lib/invoices';
import { type AdminBooking, bookingRef, bookingTotals, formatTripDate, CURRENCIES } from '@/lib/booking-admin';

const inputCls = 'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-black placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-luxury-gold focus:border-luxury-gold';

function Field({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) {
    return (
        <label className={`block space-y-1 ${className}`}>
            <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">{label}</span>
            {children}
        </label>
    );
}

export type PickableBooking = Pick<AdminBooking, 'id' | 'name' | 'phone' | 'email' | 'date' | 'time' | 'pickup_location' | 'destination' | 'vehicle' | 'quote_total' | 'add_vat' | 'deposit_paid' | 'trip_cost' | 'currency' | 'status'>;

const bookingLine = (b: PickableBooking): InvoiceItem => ({
    description: `${bookingRef(b)} · ${formatTripDate(b.date, b.time) || 'date TBC'} · ${b.pickup_location || '?'} → ${b.destination || '?'}${b.vehicle ? ` · ${b.vehicle}` : ''}${b.name ? ` · ${b.name}` : ''}`,
    quantity: 1,
    unit_price: bookingTotals(b).base,
    booking_id: String(b.id),
});

export default function InvoiceForm({ invoiceId, initial, companies, bookings, locked = false }: {
    invoiceId?: string;
    initial: InvoiceInput;
    companies: Company[];
    bookings: PickableBooking[];
    locked?: boolean;
}) {
    const router = useRouter();
    const [inv, setInv] = useState<InvoiceInput>(initial);
    const [mode, setMode] = useState<'company' | 'person'>(initial.company_id ? 'company' : 'person');
    const [picking, setPicking] = useState(false);
    const [pickQuery, setPickQuery] = useState('');
    const [saving, setSaving] = useState(false);
    const t = invoiceTotals(inv);
    const company = companies.find((c) => c.id === inv.company_id) || null;

    const set = <K extends keyof InvoiceInput>(k: K, v: InvoiceInput[K]) => setInv((x) => ({ ...x, [k]: v }));
    const text = (k: keyof InvoiceInput) => ({
        value: (inv[k] as string | null) ?? '',
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value as never),
        disabled: locked,
    });
    const setItem = (i: number, patch: Partial<InvoiceItem>) => set('items', inv.items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));

    const onInvoice = new Set(inv.items.map((i) => i.booking_id).filter(Boolean));
    const pickable = useMemo(() => {
        const q = pickQuery.trim().toLowerCase();
        return bookings.filter((b) => !onInvoice.has(String(b.id)) && (!q ||
            [bookingRef(b), b.name, b.phone, b.pickup_location, b.destination].some((v) => v?.toLowerCase().includes(q))));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [bookings, pickQuery, inv.items]);

    const addBookings = (list: PickableBooking[]) => {
        const lines = list.map(bookingLine);
        // Replace an empty placeholder line, if any.
        const kept = inv.items.filter((i) => i.description || i.unit_price);
        const first = list[0];
        setInv((x) => ({
            ...x,
            items: [...kept, ...lines],
            currency: kept.length ? x.currency : first?.currency || x.currency,
            // Individual customer: pick their details up from the booking.
            ...(mode === 'person' && first ? {
                customer_name: x.customer_name || first.name || '',
                customer_phone: x.customer_phone || first.phone || '',
                customer_email: x.customer_email || first.email || '',
            } : {}),
        }));
        toast.success(`${list.length} booking(s) added`);
    };

    const chooseCompany = (id: string) => {
        const c = companies.find((x) => x.id === id);
        setInv((x) => ({ ...x, company_id: id || null, customer_email: x.customer_email || c?.email || '', customer_phone: x.customer_phone || c?.phone || '' }));
    };

    const switchMode = (m: 'company' | 'person') => {
        setMode(m);
        if (m === 'person') set('company_id', null);
    };

    const save = async (e: React.FormEvent) => {
        e.preventDefault();
        if (mode === 'company' && !inv.company_id) return toast.error('Choose a company.');
        if (!inv.items.some((i) => i.description && i.unit_price > 0)) return toast.error('Add at least one line with an amount.');
        setSaving(true);
        const res = await saveInvoice(invoiceId || null, inv);
        setSaving(false);
        if (!res.success) return toast.error(res.error);
        toast.success(invoiceId ? 'Invoice saved' : 'Invoice created');
        if (invoiceId) router.refresh();
        else router.push(`/admin/invoices/${res.id}`);
    };

    return (
        <form onSubmit={save} className="space-y-6">
            {locked && (
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-600">
                    This invoice is paid or void, so it can no longer be edited.
                </div>
            )}

            <div className="grid lg:grid-cols-2 gap-6">
                <section className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="font-semibold text-gray-900">Bill to</h2>
                        <div className="flex p-0.5 bg-gray-100 rounded-lg text-sm">
                            <button type="button" disabled={locked} onClick={() => switchMode('person')} className={`px-3 py-1 rounded-md inline-flex items-center gap-1 ${mode === 'person' ? 'bg-white shadow font-semibold' : 'text-gray-500'}`}><User className="w-3.5 h-3.5" /> Customer</button>
                            <button type="button" disabled={locked} onClick={() => switchMode('company')} className={`px-3 py-1 rounded-md inline-flex items-center gap-1 ${mode === 'company' ? 'bg-white shadow font-semibold' : 'text-gray-500'}`}><Building2 className="w-3.5 h-3.5" /> Company</button>
                        </div>
                    </div>
                    {mode === 'company' && (
                        <Field label="Company">
                            <select className={inputCls} value={inv.company_id || ''} disabled={locked} onChange={(e) => chooseCompany(e.target.value)}>
                                <option value="">Choose a company…</option>
                                {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            {companies.length === 0 && <span className="text-xs text-gray-500">Add companies on the Companies page first.</span>}
                            {company && <span className="block text-xs text-gray-500">{[company.contact_name, company.address, company.vat_number && `VAT ${company.vat_number}`].filter(Boolean).join(' · ')}</span>}
                        </Field>
                    )}
                    <div className="grid sm:grid-cols-2 gap-4">
                        <Field label={mode === 'company' ? 'Attention (contact person)' : 'Customer name'}><input className={inputCls} {...text('customer_name')} /></Field>
                        <Field label="Phone"><input className={inputCls} inputMode="tel" {...text('customer_phone')} /></Field>
                        <Field label="Email"><input className={inputCls} type="email" {...text('customer_email')} /></Field>
                        {mode === 'person' && <Field label="Customer VAT no. (optional)"><input className={inputCls} {...text('customer_vat')} /></Field>}
                        {mode === 'person' && <Field label="Address (optional)" className="sm:col-span-2"><input className={inputCls} {...text('customer_address')} /></Field>}
                    </div>
                </section>

                <section className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
                    <h2 className="font-semibold text-gray-900">Invoice details</h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                        <Field label="Issue date"><input className={inputCls} type="date" {...text('issue_date')} /></Field>
                        <Field label="Due date">
                            <input className={inputCls} type="date" {...text('due_date')} />
                            {!locked && (
                                <span className="flex gap-1.5 pt-1">
                                    {[0, 7, 15, 30].map((d) => (
                                        <button key={d} type="button" onClick={() => set('due_date', addDays(inv.issue_date, d))} className="px-2 py-0.5 rounded border border-gray-200 text-[11px] text-gray-600 hover:border-luxury-gold">{d === 0 ? 'On receipt' : `${d} days`}</button>
                                    ))}
                                </span>
                            )}
                        </Field>
                        <Field label="Currency">
                            <select className={inputCls} value={inv.currency} disabled={locked} onChange={(e) => set('currency', e.target.value)}>
                                {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
                            </select>
                        </Field>
                    </div>
                </section>
            </div>

            <section className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                    <h2 className="font-semibold text-gray-900">Lines</h2>
                    {!locked && (
                        <button type="button" onClick={() => setPicking(true)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-luxury-gold text-sm font-semibold text-black hover:bg-luxury-gold/10">
                            <ListPlus className="w-4 h-4" /> Add bookings
                        </button>
                    )}
                </div>

                <div className="hidden sm:grid grid-cols-[1fr_80px_130px_120px_36px] gap-2 text-xs font-semibold text-gray-500 uppercase">
                    <span>Description</span><span>Qty</span><span>Rate</span><span className="text-right">Amount</span><span />
                </div>
                {inv.items.map((it, i) => (
                    <div key={i} className="grid grid-cols-[1fr_36px] sm:grid-cols-[1fr_80px_130px_120px_36px] gap-2 items-center border-b sm:border-0 border-gray-100 pb-3 sm:pb-0">
                        <input className={inputCls} placeholder="Description" value={it.description} disabled={locked} onChange={(e) => setItem(i, { description: e.target.value })} />
                        <button type="button" disabled={locked} onClick={() => set('items', inv.items.filter((_, idx) => idx !== i))} className="sm:hidden h-9 w-9 flex items-center justify-center text-red-500 hover:bg-red-50 rounded-md" aria-label="Remove line"><Trash2 className="w-4 h-4" /></button>
                        <div className="col-span-2 sm:contents grid grid-cols-3 gap-2">
                            <input className={inputCls} type="number" min={0} step="any" aria-label="Quantity" value={it.quantity} disabled={locked} onChange={(e) => setItem(i, { quantity: Number(e.target.value) })} />
                            <input className={inputCls} type="number" min={0} step="any" aria-label="Rate" placeholder="0" value={it.unit_price || ''} disabled={locked} onChange={(e) => setItem(i, { unit_price: Number(e.target.value) })} />
                            <div className="text-right text-sm font-semibold self-center">{formatMoney(it.quantity * it.unit_price, inv.currency)}</div>
                        </div>
                        <button type="button" disabled={locked} onClick={() => set('items', inv.items.filter((_, idx) => idx !== i))} className="hidden sm:flex h-9 w-9 items-center justify-center text-red-500 hover:bg-red-50 rounded-md" aria-label="Remove line"><Trash2 className="w-4 h-4" /></button>
                    </div>
                ))}
                {!locked && (
                    <button type="button" onClick={() => set('items', [...inv.items, { description: '', quantity: 1, unit_price: 0 }])} className="inline-flex items-center gap-1 text-sm text-luxury-gold font-semibold"><Plus className="w-4 h-4" /> Add line</button>
                )}

                <div className="grid md:grid-cols-[1fr_320px] gap-6 pt-2">
                    <div className="grid sm:grid-cols-2 gap-4 content-start">
                        <Field label={`Discount (${inv.currency})`}><input className={inputCls} type="number" min={0} step="any" placeholder="0" disabled={locked} value={inv.discount || ''} onChange={(e) => set('discount', Number(e.target.value))} /></Field>
                        <Field label="VAT % (optional)"><input className={inputCls} type="number" min={0} step="any" placeholder="0" disabled={locked} value={inv.vat_percent || ''} onChange={(e) => set('vat_percent', Number(e.target.value))} /></Field>
                    </div>
                    <div className="rounded-lg bg-gray-50 border border-gray-200 p-4 space-y-1 text-sm">
                        <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatMoney(t.subtotal, inv.currency)}</span></div>
                        {t.discount > 0 && <div className="flex justify-between text-gray-600"><span>Discount</span><span>− {formatMoney(t.discount, inv.currency)}</span></div>}
                        {t.vat > 0 && <div className="flex justify-between text-gray-600"><span>VAT ({inv.vat_percent}%)</span><span>{formatMoney(t.vat, inv.currency)}</span></div>}
                        <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200"><span>Total</span><span>{formatMoney(t.total, inv.currency)}</span></div>
                    </div>
                </div>
            </section>

            <section className="grid lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-gray-200 p-5"><Field label="Notes (shown on invoice)"><textarea rows={4} className={inputCls} {...text('notes')} /></Field></div>
                <div className="bg-white rounded-xl border border-gray-200 p-5"><Field label="Terms (one per line)"><textarea rows={4} className={inputCls} {...text('terms')} /></Field></div>
            </section>

            {!locked && (
                <div className="sticky bottom-0 -mx-4 md:-mx-8 px-4 md:px-8 py-3 bg-gray-100/95 backdrop-blur border-t border-gray-200 flex items-center justify-between gap-4 z-20">
                    <div className="text-sm text-gray-600">Total <span className="font-bold text-gray-900 text-base ml-1">{formatMoney(t.total, inv.currency)}</span></div>
                    <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-luxury-gold text-black text-sm font-bold hover:bg-luxury-gold/90">
                        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} {invoiceId ? 'Save Changes' : 'Create Invoice'}
                    </button>
                </div>
            )}

            {picking && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-6" onClick={() => setPicking(false)}>
                    <div className="bg-white w-full max-w-2xl max-h-[85vh] rounded-t-2xl sm:rounded-2xl flex flex-col" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Add bookings">
                        <div className="p-4 border-b border-gray-200 flex items-center gap-3">
                            <input autoFocus className={inputCls} placeholder="Search ref, customer, route…" value={pickQuery} onChange={(e) => setPickQuery(e.target.value)} />
                            <button type="button" onClick={() => setPicking(false)} className="p-2 rounded-md hover:bg-gray-100" aria-label="Close"><X className="w-5 h-5" /></button>
                        </div>
                        <div className="overflow-y-auto divide-y divide-gray-100">
                            {pickable.map((b) => (
                                <button key={b.id} type="button" onClick={() => addBookings([b])} className="w-full text-left p-4 hover:bg-gray-50 flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <div className="font-medium text-sm truncate">{bookingRef(b)} · {b.pickup_location} → {b.destination}</div>
                                        <div className="text-xs text-gray-500">{formatTripDate(b.date, b.time) || 'No date'} · {b.name || b.phone || 'Unnamed'} · {b.status}</div>
                                    </div>
                                    <span className="text-sm font-semibold whitespace-nowrap">{formatMoney(bookingTotals(b).base, b.currency || 'SAR')}</span>
                                </button>
                            ))}
                            {pickable.length === 0 && <p className="p-8 text-center text-sm text-gray-500">No priced, un-invoiced bookings found.</p>}
                        </div>
                        {pickable.length > 1 && (
                            <div className="p-3 border-t border-gray-200 flex justify-end">
                                <button type="button" onClick={() => { addBookings(pickable); setPicking(false); }} className="px-4 py-2 rounded-lg bg-luxury-black text-white text-sm font-semibold">Add all {pickable.length}</button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </form>
    );
}
