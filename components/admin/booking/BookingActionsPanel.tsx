'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Mail, Link2, Copy, Users, Truck, FileText, Trash2, Loader2, Send, Receipt, Download, CheckCircle2 } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import {
    type AdminBooking, type DocKind, WHATSAPP_TEMPLATES, b2bMessage, clientDetailsMessage, driverMessage,
    docUrl, driverUrl, waLink, phoneDigits, bookingTotals,
} from '@/lib/booking-admin';
import { sendDocumentEmail, logBookingActivity, deleteBooking, updateBooking } from '@/actions/admin-bookings';
import { bookingInvoice } from '@/actions/invoices';
import { invoiceUrl } from '@/lib/invoices';

const DOCS: { key: DocKind; label: string; icon: typeof FileText }[] = [
    { key: 'quotation', label: 'Quotation', icon: FileText },
    { key: 'invoice', label: 'Invoice', icon: Receipt },
    { key: 'receipt', label: 'Receipt', icon: CheckCircle2 },
];

const btn = 'w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50';
const outline = `${btn} border border-gray-300 bg-white text-gray-800 hover:bg-gray-50`;
const iconBtn = 'h-8 w-8 shrink-0 inline-flex items-center justify-center rounded-md border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40';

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
    const [cc, setCc] = useState(b.cc_emails || '');
    const [busy, setBusy] = useState<string | null>(null);
    const hasPrice = bookingTotals(b).hasPrice;
    const ready = !!b.token;
    const status = b.status || 'pending';
    const canConfirm = status !== 'cancelled' && (!b.invoice_id || !['confirmed', 'in_progress', 'completed'].includes(status));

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

    const labelOf = (doc: DocKind) => DOCS.find((d) => d.key === doc)!.label;

    const run = async (key: string, fn: () => Promise<unknown>) => {
        setBusy(key);
        try { await fn(); } finally { setBusy(null); router.refresh(); }
    };

    // Opens the tab first (so pop-up blockers allow it), then points it at a URL made on the server.
    const openAfter = async (make: () => Promise<string | null>) => {
        const w = window.open('about:blank', '_blank');
        const url = await make();
        if (!url) return w?.close();
        if (w) w.location.href = url; else window.location.href = url;
    };

    /** This booking's numbered invoice (created and issued on first use). null = invoices.sql not run yet. */
    const numberedInvoice = async (opts: { email?: boolean; confirm?: boolean } = {}) => {
        const res = await bookingInvoice(b.id, { ...opts, cc });
        if (res.success) return res;
        if (/does not exist|schema cache/i.test(res.error)) return null;
        toast.error(res.error);
        return false as const;
    };

    const download = (doc: DocKind) => {
        if (doc !== 'invoice') return void window.open(`/trip/${b.token}/?doc=${doc}&print=1`, '_blank');
        run('dl-invoice', () => openAfter(async () => {
            const inv = await numberedInvoice();
            if (inv === false) return null;
            return inv ? `/invoice/${inv.token}/?print=1` : `/trip/${b.token}/?doc=invoice&print=1`;
        }));
    };

    const email = (doc: DocKind) => run(`em-${doc}`, async () => {
        if (doc === 'invoice') {
            const inv = await numberedInvoice({ email: true });
            if (inv === false) return;
            if (inv) return inv.emailed ? toast.success(`Invoice emailed to ${b.email}`) : toast.error(inv.emailError || 'Email failed');
        }
        const res = await sendDocumentEmail(b.id, doc, cc);
        if (res.success) toast.success(`${labelOf(doc)} emailed to ${b.email}`); else toast.error(res.error);
    });

    const waText = (doc: DocKind, url: string) =>
        `Assalamu Alaikum${b.name ? ' ' + b.name.split(' ')[0] : ''},\n\nHere is your ${doc}: ${url}`;

    const whatsapp = (doc: DocKind) => {
        if (doc !== 'invoice') return openWhatsApp(b.phone, waText(doc, docUrl(b, doc)), `💬 ${labelOf(doc)} link sent on WhatsApp`);
        run('wa-invoice', () => openAfter(async () => {
            const inv = await numberedInvoice();
            if (inv === false) return null;
            await logBookingActivity(b.id, '💬 Invoice link sent on WhatsApp');
            return waLink(b.phone, waText('invoice', inv ? invoiceUrl(inv) : docUrl(b, 'invoice')));
        }));
    };

    const copyLink = (doc: DocKind) => {
        if (doc !== 'invoice') return copy(docUrl(b, doc), 'Link');
        run('cp-invoice', async () => {
            const inv = await numberedInvoice();
            if (inv !== false) await copy(inv ? invoiceUrl(inv) : docUrl(b, 'invoice'), 'Invoice link');
        });
    };

    const confirmAndInvoice = () => run('confirm', async () => {
        const inv = await numberedInvoice({ confirm: true, email: !!b.email });
        if (inv === false) return;
        if (!inv) {
            // invoices.sql not run yet: confirm and send the booking's simple invoice.
            const up = await updateBooking(b.id, { status: 'confirmed' });
            if (!up.success) return toast.error(up.error);
            if (b.email) {
                const res = await sendDocumentEmail(b.id, 'invoice', cc);
                if (!res.success) return toast.error(`Confirmed, but email failed: ${res.error}`);
            }
            return toast.success(b.email ? 'Booking confirmed · invoice emailed' : 'Booking confirmed');
        }
        if (b.email && !inv.emailed) return toast.error(`Confirmed and invoice created, but email failed: ${inv.emailError}`);
        toast.success(b.email ? `Booking confirmed · invoice emailed to ${b.email}` : 'Booking confirmed · invoice created');
    });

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

            <Panel title="Documents · one click">
                {!hasPrice && <p className="text-xs text-orange-600">Set the total price (Edit Details) to unlock documents.</p>}
                {canConfirm && (
                    <button disabled={!hasPrice || !!busy} onClick={confirmAndInvoice} className={`${btn} py-3 bg-green-600 text-white hover:bg-green-700`}>
                        {busy === 'confirm' ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                        {b.email ? 'Confirm + Email Invoice' : 'Confirm + Create Invoice'}
                    </button>
                )}
                <ul className="divide-y divide-gray-100 border border-gray-200 rounded-lg">
                    {DOCS.map((d) => (
                        <li key={d.key} className="flex items-center gap-1.5 px-3 py-2">
                            <d.icon className="w-4 h-4 text-luxury-gold shrink-0" />
                            <span className="text-sm font-semibold flex-1 min-w-0">
                                {d.label}
                                {d.key === 'invoice' && b.invoice_id && <Link href={`/admin/invoices/${b.invoice_id}`} className="ml-1.5 text-[11px] font-normal text-blue-700 hover:underline">open</Link>}
                            </span>
                            <button disabled={!hasPrice || !!busy} onClick={() => download(d.key)} className={iconBtn} title={`Download ${d.label} (PDF)`} aria-label={`Download ${d.label}`}>
                                {busy === `dl-${d.key}` ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                            </button>
                            <button disabled={!hasPrice || !b.email || !!busy} onClick={() => email(d.key)} className={iconBtn} title={b.email ? `Email ${d.label} to ${b.email}` : 'Add the customer email first'} aria-label={`Email ${d.label}`}>
                                {busy === `em-${d.key}` ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                            </button>
                            <button disabled={!hasPrice || !phoneDigits(b.phone) || !!busy} onClick={() => whatsapp(d.key)} className={`${iconBtn} text-[#128C7E]`} title={`Send ${d.label} on WhatsApp`} aria-label={`WhatsApp ${d.label}`}>
                                {busy === `wa-${d.key}` ? <Loader2 className="w-4 h-4 animate-spin" /> : <FaWhatsapp className="w-4 h-4" />}
                            </button>
                            <button disabled={!hasPrice || !!busy} onClick={() => copyLink(d.key)} className={iconBtn} title={`Copy ${d.label} link`} aria-label={`Copy ${d.label} link`}>
                                {busy === `cp-${d.key}` ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
                            </button>
                        </li>
                    ))}
                </ul>
                <p className="text-[11px] text-gray-400 leading-snug">
                    Customer details come from this booking. Download opens the PDF view (choose &ldquo;Save as PDF&rdquo;). Invoice is numbered (INV-…) with payment tracking.
                </p>
                <input value={cc} onChange={(e) => setCc(e.target.value)} placeholder="CC emails (optional, comma separated)"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-luxury-gold" />
                {!b.email && <p className="text-xs text-gray-500">Add the customer email (Edit Details) to send by email.</p>}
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
