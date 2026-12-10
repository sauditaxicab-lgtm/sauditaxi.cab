'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Mail, Link2, Printer, Ban, Trash2, Loader2, Plus, Receipt, RotateCcw, FileCheck2 } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import {
    type Invoice, type Payment, type Company, PAYMENT_METHODS,
    invoiceTotals, invoiceRef, receiptRef, invoiceUrl, invoiceWhatsApp, receiptWhatsApp,
    formatMoney, formatDay, displayStatus, STATUS_STYLES, todayISO,
} from '@/lib/invoices';
import { phoneDigits } from '@/lib/booking-admin';
import { setInvoiceStatus, deleteInvoice, addPayment, deletePayment, sendInvoiceEmail, sendReceiptEmail } from '@/actions/invoices';

const btn = 'w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50';
const outline = `${btn} border border-gray-300 bg-white text-gray-800 hover:bg-gray-50`;
const inputCls = 'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-luxury-gold';

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide">{title}</h3>
            {children}
        </section>
    );
}

export default function InvoicePanel({ invoice: inv, payments, company }: { invoice: Invoice; payments: Payment[]; company: Company | null }) {
    const router = useRouter();
    const t = invoiceTotals(inv);
    const st = STATUS_STYLES[displayStatus(inv)];
    const phone = inv.customer_phone || company?.phone;
    const email = inv.customer_email || company?.email;
    const [busy, setBusy] = useState<string | null>(null);
    const [cc, setCc] = useState('');
    const [pay, setPay] = useState({ amount: t.balance ? String(t.balance) : '', method: 'Cash', paid_at: todayISO(), reference: '' });

    const run = async (key: string, fn: () => Promise<{ success: boolean; error?: string }>, ok: string) => {
        setBusy(key);
        const res = await fn();
        setBusy(null);
        if (!res.success) { toast.error(res.error || 'Failed'); return false; }
        toast.success(ok);
        router.refresh();
        return true;
    };

    const issueIfDraft = async () => { if (inv.status === 'draft') await setInvoiceStatus(inv.id, 'issue'); };

    const whatsapp = async () => {
        if (!phoneDigits(phone)) return toast.error('No phone number on this invoice.');
        await issueIfDraft();
        window.open(`https://wa.me/${phoneDigits(phone)}?text=${encodeURIComponent(invoiceWhatsApp({ ...inv, status: inv.status === 'draft' ? 'issued' : inv.status }, company))}`, '_blank', 'noopener');
        router.refresh();
    };

    const copyLink = async () => {
        await issueIfDraft();
        await navigator.clipboard.writeText(invoiceUrl(inv));
        toast.success('Invoice link copied');
        router.refresh();
    };

    const recordPayment = async (e: React.FormEvent) => {
        e.preventDefault();
        const ok = await run('pay', () => addPayment(inv.id, { amount: Number(pay.amount), method: pay.method, paid_at: pay.paid_at, reference: pay.reference }), 'Payment recorded');
        if (ok) setPay((p) => ({ ...p, amount: '', reference: '' }));
    };

    const spin = (k: string) => busy === k && <Loader2 className="w-4 h-4 animate-spin" />;
    const editable = inv.status !== 'void';

    return (
        <aside className="space-y-4 xl:sticky xl:top-20">
            <section className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <div className="text-xs text-gray-500 uppercase font-semibold">Balance due</div>
                        <div className="text-2xl font-bold">{formatMoney(t.balance, inv.currency)}</div>
                        <div className="text-xs text-gray-500">of {formatMoney(t.total, inv.currency)}{inv.due_date ? ` · due ${formatDay(inv.due_date)}` : ''}</div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${st.cls}`}>{st.label}</span>
                </div>
                {t.total > 0 && (
                    <div className="h-2 rounded-full bg-gray-100 overflow-hidden" aria-label={`${Math.round((t.paid / t.total) * 100)}% paid`}>
                        <div className="h-full bg-green-500" style={{ width: `${Math.min(100, (t.paid / t.total) * 100)}%` }} />
                    </div>
                )}
                {inv.status === 'draft' && (
                    <button onClick={() => run('issue', () => setInvoiceStatus(inv.id, 'issue'), 'Invoice issued')} className={`${btn} bg-luxury-gold text-black hover:bg-luxury-gold/90`}>
                        {spin('issue') || <FileCheck2 className="w-4 h-4" />} Issue Invoice
                    </button>
                )}
                {inv.status === 'draft' && <p className="text-xs text-gray-500">Drafts are private. Sending or copying the link issues the invoice automatically.</p>}
            </section>

            {editable && (
                <Panel title="Send to customer">
                    <button onClick={whatsapp} disabled={!!busy} className={`${btn} bg-[#25D366] text-white hover:bg-[#1ebe5a]`}><FaWhatsapp className="w-4 h-4" /> Send on WhatsApp</button>
                    <input value={cc} onChange={(e) => setCc(e.target.value)} placeholder="CC emails (optional)" className={`${inputCls} text-xs`} />
                    <button onClick={() => run('email', () => sendInvoiceEmail(inv.id, cc), `Invoice emailed to ${email}`)} disabled={!email || !!busy} className={`${btn} bg-luxury-black text-white hover:bg-black/80`}>
                        {spin('email') || <Mail className="w-4 h-4" />} Email Invoice
                    </button>
                    {!email && <p className="text-xs text-gray-500">Add an email to send by email.</p>}
                    <div className="grid grid-cols-2 gap-2">
                        <button onClick={copyLink} className={outline}><Link2 className="w-4 h-4" /> Copy Link</button>
                        <a href={`/invoice/${inv.token}/?print=1&preview=1`} target="_blank" rel="noopener noreferrer" className={outline}><Printer className="w-4 h-4" /> Print / PDF</a>
                    </div>
                </Panel>
            )}

            <Panel title={`Payments (${payments.length})`}>
                {payments.length > 0 && (
                    <ul className="divide-y divide-gray-100 text-sm">
                        {payments.map((p) => (
                            <li key={p.id} className="py-2 space-y-1">
                                <div className="flex justify-between gap-2">
                                    <span className="font-semibold">{formatMoney(p.amount, inv.currency)}</span>
                                    <span className="text-xs text-gray-500">{receiptRef(p)}</span>
                                </div>
                                <div className="text-xs text-gray-500">{formatDay(p.paid_at)} · {p.method}{p.reference ? ` · ${p.reference}` : ''}</div>
                                <div className="flex gap-3 text-xs">
                                    <a href={`/invoice/${inv.token}/?receipt=${p.id}&print=1&preview=1`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-gray-700 hover:text-luxury-gold"><Receipt className="w-3.5 h-3.5" /> Receipt</a>
                                    {phoneDigits(phone) && (
                                        <a href={`https://wa.me/${phoneDigits(phone)}?text=${encodeURIComponent(receiptWhatsApp(inv, p))}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#128C7E]"><FaWhatsapp className="w-3.5 h-3.5" /> Send</a>
                                    )}
                                    {email && <button onClick={() => run(`r-${p.id}`, () => sendReceiptEmail(p.id), 'Receipt emailed')} className="inline-flex items-center gap-1 text-gray-700 hover:text-luxury-gold"><Mail className="w-3.5 h-3.5" /> Email</button>}
                                    <button onClick={() => confirm(`Delete payment ${receiptRef(p)}?`) && run(`d-${p.id}`, () => deletePayment(p.id), 'Payment deleted')} className="ml-auto text-red-500 hover:text-red-700" aria-label="Delete payment"><Trash2 className="w-3.5 h-3.5" /></button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
                {editable && t.balance > 0 && (
                    <form onSubmit={recordPayment} className="space-y-2 pt-2 border-t border-gray-100">
                        <div className="grid grid-cols-2 gap-2">
                            <input className={inputCls} type="number" min={0} step="any" required placeholder="Amount" aria-label="Amount" value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} />
                            <select className={inputCls} aria-label="Method" value={pay.method} onChange={(e) => setPay({ ...pay, method: e.target.value })}>{PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}</select>
                            <input className={inputCls} type="date" aria-label="Payment date" value={pay.paid_at} onChange={(e) => setPay({ ...pay, paid_at: e.target.value })} />
                            <input className={inputCls} placeholder="Reference" aria-label="Reference" value={pay.reference} onChange={(e) => setPay({ ...pay, reference: e.target.value })} />
                        </div>
                        <button disabled={!!busy} className={`${btn} bg-green-600 text-white hover:bg-green-700`}>{spin('pay') || <Plus className="w-4 h-4" />} Record Payment</button>
                    </form>
                )}
                {t.balance === 0 && t.total > 0 && <p className="text-sm text-green-700 font-medium">✓ Fully paid</p>}
            </Panel>

            <div className="grid grid-cols-2 gap-2">
                {inv.status === 'void' ? (
                    <button onClick={() => run('draft', () => setInvoiceStatus(inv.id, 'draft'), 'Invoice restored as draft')} className={outline}><RotateCcw className="w-4 h-4" /> Restore</button>
                ) : (
                    <button onClick={() => confirm('Void this invoice? Its bookings can then be billed again.') && run('void', () => setInvoiceStatus(inv.id, 'void'), 'Invoice voided')} className={`${btn} border border-orange-200 bg-white text-orange-700 hover:bg-orange-50`}><Ban className="w-4 h-4" /> Void</button>
                )}
                <button onClick={async () => { if (confirm(`Delete ${invoiceRef(inv)}?`) && await run('del', () => deleteInvoice(inv.id), 'Invoice deleted')) router.push('/admin/invoices'); }}
                    className={`${btn} border border-red-200 bg-white text-red-600 hover:bg-red-50`}>{spin('del') || <Trash2 className="w-4 h-4" />} Delete</button>
            </div>
        </aside>
    );
}
