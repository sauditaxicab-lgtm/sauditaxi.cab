'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Mail, Printer, Link2, Copy, Users, Truck, FileText, Trash2, Loader2, Send, Receipt } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import {
    type AdminBooking, type DocKind, WHATSAPP_TEMPLATES, b2bMessage, clientDetailsMessage, driverMessage,
    docUrl, driverUrl, waLink, phoneDigits, bookingTotals,
} from '@/lib/booking-admin';
import { sendDocumentEmail, logBookingActivity, deleteBooking } from '@/actions/admin-bookings';
import { invoiceFromBooking } from '@/actions/invoices';

const DOCS: { key: DocKind; label: string }[] = [
    { key: 'quotation', label: 'Quotation' },
    { key: 'invoice', label: 'Invoice' },
    { key: 'receipt', label: 'Receipt' },
];

const btn = 'w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50';
const outline = `${btn} border border-gray-300 bg-white text-gray-800 hover:bg-gray-50`;

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide">{title}</h3>
            {children}
        </section>
    );
}

export default function BookingActionsPanel({ booking: b, disabled }: { booking: AdminBooking; disabled: boolean }) {
    const router = useRouter();
    const [doc, setDoc] = useState<DocKind>('quotation');
    const [cc, setCc] = useState(b.cc_emails || '');
    const [busy, setBusy] = useState<string | null>(null);
    const hasPrice = bookingTotals(b).hasPrice;
    const ready = !!b.token;

    const log = async (text: string) => {
        await logBookingActivity(b.id, text);
        router.refresh();
    };

    const openWhatsApp = (phone: string | null, text: string, logText: string) => {
        if (!phoneDigits(phone)) return toast.error('No phone number saved.');
        window.open(waLink(phone, text), '_blank', 'noopener');
        log(logText);
    };

    const copy = async (text: string, what: string) => {
        await navigator.clipboard.writeText(text);
        toast.success(`${what} copied`);
    };

    const emailDoc = async () => {
        setBusy('email');
        const res = await sendDocumentEmail(b.id, doc, cc);
        setBusy(null);
        if (!res.success) return toast.error(res.error);
        toast.success(`${DOCS.find((d) => d.key === doc)!.label} emailed`);
        router.refresh();
    };

    const createInvoice = async () => {
        setBusy('invoice');
        const res = await invoiceFromBooking(b.id);
        setBusy(null);
        if (!res.success) return toast.error(res.error);
        router.push(`/admin/invoices/${res.id}`);
    };

    const remove = async () => {
        if (!confirm('Delete this booking permanently? This cannot be undone.')) return;
        setBusy('delete');
        const res = await deleteBooking(b.id);
        setBusy(null);
        if (!res.success) return toast.error(res.error);
        toast.success('Booking deleted');
        router.push('/admin/bookings');
    };

    if (!ready) {
        return (
            <aside className="rounded-xl border border-orange-200 bg-orange-50 p-5 text-sm text-orange-900 space-y-2">
                <p className="font-semibold">Run the database update to unlock documents and driver links.</p>
                <p>Open Supabase → SQL Editor, paste <code className="bg-white px-1 rounded">supabase/booking_admin.sql</code> and click Run.</p>
            </aside>
        );
    }

    return (
        <aside className={`space-y-4 xl:sticky xl:top-20 ${disabled ? 'opacity-60 pointer-events-none' : ''}`}>
            {disabled && <p className="text-xs text-gray-500">Save or cancel your edits to use these actions.</p>}

            <Panel title="Quick WhatsApp to customer">
                <div className="grid grid-cols-2 gap-2">
                    {WHATSAPP_TEMPLATES.map((t) => (
                        <button key={t.key} onClick={() => openWhatsApp(b.phone, t.build(b), `💬 ${t.label} sent on WhatsApp`)}
                            className={`${btn} bg-[#25D366]/10 text-[#128C7E] hover:bg-[#25D366]/20`}>
                            <FaWhatsapp className="w-4 h-4" /> {t.label}
                        </button>
                    ))}
                </div>
            </Panel>

            <Panel title="Documents">
                <div className="grid grid-cols-3 gap-1 p-1 bg-gray-100 rounded-lg">
                    {DOCS.map((d) => (
                        <button key={d.key} onClick={() => setDoc(d.key)}
                            className={`py-1.5 rounded-md text-sm font-medium ${doc === d.key ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-800'}`}>{d.label}</button>
                    ))}
                </div>
                {!hasPrice && <p className="text-xs text-orange-600">Set the total price (Edit Details) before sending documents.</p>}
                <div className="grid grid-cols-2 gap-2">
                    <a href={`/trip/${b.token}/?doc=${doc}&print=1`} target="_blank" rel="noopener noreferrer" className={outline}><Printer className="w-4 h-4" /> View / Print</a>
                    <button onClick={() => copy(docUrl(b, doc), 'Link')} className={outline}><Link2 className="w-4 h-4" /> Copy Link</button>
                </div>
                <button disabled={!hasPrice} onClick={() => openWhatsApp(b.phone, `Assalamu Alaikum${b.name ? ' ' + b.name.split(' ')[0] : ''},\n\nHere is your ${doc}: ${docUrl(b, doc)}`, `💬 ${doc[0].toUpperCase() + doc.slice(1)} link sent on WhatsApp`)}
                    className={`${btn} bg-[#25D366] text-white hover:bg-[#1ebe5a]`}>
                    <FaWhatsapp className="w-4 h-4" /> Send on WhatsApp
                </button>
                <input value={cc} onChange={(e) => setCc(e.target.value)} placeholder="CC emails (comma separated, optional)"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-luxury-gold" />
                <button disabled={!hasPrice || !b.email || busy === 'email'} onClick={emailDoc} className={`${btn} bg-luxury-black text-white hover:bg-black/80`}>
                    {busy === 'email' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />} Email {DOCS.find((d) => d.key === doc)!.label}
                </button>
                {!b.email && <p className="text-xs text-gray-500">Add the customer email to send by email.</p>}
                <div className="border-t border-gray-100 pt-3">
                    {b.invoice_id ? (
                        <Link href={`/admin/invoices/${b.invoice_id}`} className={outline}><Receipt className="w-4 h-4" /> Open Numbered Invoice</Link>
                    ) : (
                        <button disabled={!hasPrice || busy === 'invoice'} onClick={createInvoice} className={outline}>
                            {busy === 'invoice' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Receipt className="w-4 h-4" />} Create Numbered Invoice
                        </button>
                    )}
                    <p className="text-[11px] text-gray-400 mt-1.5">Numbered invoice (INV-…) with payment tracking and receipts.</p>
                </div>
            </Panel>

            <Panel title="Driver">
                <button onClick={() => openWhatsApp(b.driver_phone, driverMessage(b), `🚖 Trip sent to driver ${b.driver_name || ''} on WhatsApp`)} disabled={!b.driver_phone}
                    className={`${btn} bg-[#25D366] text-white hover:bg-[#1ebe5a]`}>
                    <Send className="w-4 h-4" /> Send to Driver (WhatsApp)
                </button>
                <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => copy(driverMessage(b), 'Driver message')} className={outline}><Copy className="w-4 h-4" /> Copy Trip</button>
                    <button onClick={() => copy(driverUrl(b), 'Driver link')} className={outline}><Truck className="w-4 h-4" /> Driver Link</button>
                </div>
                <a href={`/admin/handover/${b.id}/`} target="_blank" rel="noopener noreferrer" className={outline}><FileText className="w-4 h-4" /> Driver Handover Sheet (PDF)</a>
                {!b.driver_phone && <p className="text-xs text-gray-500">Add the driver phone (Edit Details) to send on WhatsApp.</p>}
            </Panel>

            <Panel title="Copy & share">
                <button onClick={() => copy(b2bMessage(b), 'B2B message')} className={outline}><Users className="w-4 h-4" /> Copy B2B Message</button>
                <button onClick={() => copy(clientDetailsMessage(b), 'Client details')} className={outline}><Copy className="w-4 h-4" /> Copy Client Details</button>
                <p className="text-[11px] text-gray-400">B2B message hides the customer&apos;s contact details and your price, for sharing with partner companies.</p>
            </Panel>

            <button onClick={remove} disabled={busy === 'delete'} className={`${btn} border border-red-200 bg-white text-red-600 hover:bg-red-50`}>
                {busy === 'delete' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} Delete This Booking
            </button>
        </aside>
    );
}
