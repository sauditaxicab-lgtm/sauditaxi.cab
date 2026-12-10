import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Phone } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { BUSINESS_CONFIG } from '@/lib/constants';
import {
    type Invoice, type Payment, type Company, invoiceTotals, invoiceRef, receiptRef, formatMoney, formatDay,
    displayStatus, STATUS_STYLES, BANK_DETAILS,
} from '@/lib/invoices';
import PrintButton from '@/components/trip/PrintButton';

export const revalidate = 0;
export const metadata: Metadata = {
    title: { absolute: `Invoice | ${BUSINESS_CONFIG.NAME}` },
    robots: { index: false, follow: false },
};

type Doc = { invoice: Invoice; company: Company | null; payments: Payment[] };

async function load(token: string, preview: boolean): Promise<Doc | null> {
    const supabase = await createClient();
    const { data } = await supabase.rpc('get_invoice_by_token', { p_token: token });
    if (data) return data as Doc;
    // Drafts are hidden from customers; a logged-in admin may still preview them.
    if (!preview || !/^[a-f0-9]{32}$/.test(token)) return null;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const { data: inv } = await supabase.from('invoices').select('*').eq('token', token).maybeSingle();
    if (!inv) return null;
    const [{ data: company }, { data: payments }] = await Promise.all([
        inv.company_id ? supabase.from('companies').select('*').eq('id', inv.company_id).maybeSingle() : Promise.resolve({ data: null }),
        supabase.from('payments').select('*').eq('invoice_id', inv.id).order('paid_at').order('receipt_number'),
    ]);
    return { invoice: inv as Invoice, company: (company as Company) || null, payments: (payments || []) as Payment[] };
}

export default async function InvoiceDocument({ params, searchParams }: {
    params: Promise<{ token: string }>;
    searchParams: Promise<{ receipt?: string; print?: string; preview?: string }>;
}) {
    const { token } = await params;
    const sp = await searchParams;
    const doc = await load(token, sp.preview === '1');
    if (!doc) notFound();
    const { invoice: inv, company, payments } = doc;
    const cur = inv.currency || 'SAR';
    const t = invoiceTotals(inv);
    const receipt = sp.receipt ? payments.find((p) => p.id === sp.receipt) : undefined;
    if (sp.receipt && !receipt) notFound();
    const st = STATUS_STYLES[displayStatus(inv)];

    // Balance right after this receipt's payment (payments are in date order).
    const paidUpTo = receipt ? payments.slice(0, payments.indexOf(receipt) + 1).reduce((s, p) => s + Number(p.amount), 0) : 0;

    const billed = (
        <div>
            <h2 className="text-xs uppercase tracking-widest text-zinc-400 font-bold mb-2">{receipt ? 'Received from' : 'Billed to'}</h2>
            {company ? (
                <>
                    <div className="font-semibold text-lg">{company.name}</div>
                    {inv.customer_name && <div className="text-sm text-zinc-600">Attn: {inv.customer_name}</div>}
                    {(inv.customer_address || company.address) && <div className="text-sm text-zinc-600 whitespace-pre-line">{inv.customer_address || company.address}</div>}
                    {(inv.customer_vat || company.vat_number) && <div className="text-sm text-zinc-600">VAT/CR: {inv.customer_vat || company.vat_number}</div>}
                </>
            ) : (
                <>
                    <div className="font-semibold text-lg">{inv.customer_name || 'Valued Customer'}</div>
                    {inv.customer_address && <div className="text-sm text-zinc-600 whitespace-pre-line">{inv.customer_address}</div>}
                    {inv.customer_vat && <div className="text-sm text-zinc-600">VAT/CR: {inv.customer_vat}</div>}
                </>
            )}
            {inv.customer_phone && <div className="text-sm text-zinc-600">{inv.customer_phone}</div>}
            {inv.customer_email && <div className="text-sm text-zinc-600">{inv.customer_email}</div>}
        </div>
    );

    return (
        <main className="min-h-screen bg-zinc-100 py-8 md:py-12 px-4 print:bg-white print:p-0">
            <article className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden print:shadow-none print:rounded-none text-zinc-800">
                <header className="bg-luxury-black text-white px-6 md:px-10 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:[-webkit-print-color-adjust:exact] print:[print-color-adjust:exact]">
                    <div>
                        <div className="text-2xl font-serif font-bold text-luxury-gold">{BUSINESS_CONFIG.NAME}</div>
                        <div className="text-white/60 text-sm">Private Taxi &amp; Chauffeur Service</div>
                    </div>
                    <div className="sm:text-right">
                        <div className="text-xs uppercase tracking-[0.2em] text-white/60">{receipt ? 'Payment Receipt' : 'Invoice'}</div>
                        <div className="text-xl font-bold">{receipt ? receiptRef(receipt) : invoiceRef(inv)}</div>
                        <div className="text-white/60 text-sm">{formatDay(receipt ? receipt.paid_at : inv.issue_date)}</div>
                    </div>
                </header>

                <div className="px-6 md:px-10 py-8 space-y-8">
                    {inv.status === 'draft' && <div className="rounded-lg bg-zinc-100 border border-zinc-300 px-4 py-3 text-sm font-medium print:hidden">Draft preview: the customer cannot see this until it is issued.</div>}
                    {inv.status === 'void' && <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm font-medium">This invoice has been cancelled (void).</div>}

                    {receipt ? (
                        <>
                            <section className="grid sm:grid-cols-2 gap-6">
                                {billed}
                                <dl className="text-sm space-y-1.5">
                                    <div className="flex justify-between gap-4"><dt className="text-zinc-500">For invoice</dt><dd className="font-medium">{invoiceRef(inv)}</dd></div>
                                    <div className="flex justify-between gap-4"><dt className="text-zinc-500">Payment date</dt><dd>{formatDay(receipt.paid_at)}</dd></div>
                                    <div className="flex justify-between gap-4"><dt className="text-zinc-500">Method</dt><dd>{receipt.method}</dd></div>
                                    {receipt.reference && <div className="flex justify-between gap-4"><dt className="text-zinc-500">Reference</dt><dd className="break-all">{receipt.reference}</dd></div>}
                                </dl>
                            </section>
                            <section className="rounded-xl border-2 border-green-600 bg-green-50 p-6 text-center">
                                <div className="text-xs uppercase tracking-widest text-green-800 font-bold">Amount received</div>
                                <div className="text-4xl font-bold text-green-800 mt-1">{formatMoney(receipt.amount, cur)}</div>
                            </section>
                            <section className="flex justify-end">
                                <dl className="w-full sm:w-80 text-sm space-y-1">
                                    <div className="flex justify-between"><dt>Invoice total</dt><dd>{formatMoney(t.total, cur)}</dd></div>
                                    <div className="flex justify-between text-zinc-600"><dt>Paid to date</dt><dd>{formatMoney(paidUpTo, cur)}</dd></div>
                                    <div className="flex justify-between font-bold pt-2 mt-2 border-t-2 border-zinc-900"><dt>Balance remaining</dt><dd>{formatMoney(Math.max(t.total - paidUpTo, 0), cur)}</dd></div>
                                </dl>
                            </section>
                            <p className="text-sm text-zinc-600">Thank you for travelling with {BUSINESS_CONFIG.NAME}.</p>
                        </>
                    ) : (
                        <>
                            <section className="grid sm:grid-cols-2 gap-6">
                                {billed}
                                <dl className="text-sm space-y-1.5">
                                    <div className="flex justify-between gap-4"><dt className="text-zinc-500">Invoice no.</dt><dd className="font-medium">{invoiceRef(inv)}</dd></div>
                                    <div className="flex justify-between gap-4"><dt className="text-zinc-500">Issue date</dt><dd>{formatDay(inv.issue_date)}</dd></div>
                                    {inv.due_date && <div className="flex justify-between gap-4"><dt className="text-zinc-500">Due date</dt><dd>{inv.due_date <= inv.issue_date ? 'On receipt' : formatDay(inv.due_date)}</dd></div>}
                                    <div className="flex justify-between gap-4 items-center"><dt className="text-zinc-500">Status</dt><dd><span className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${st.cls}`}>{st.label}</span></dd></div>
                                </dl>
                            </section>

                            <section className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b-2 border-zinc-900 text-left">
                                            <th className="py-2 pr-3 font-semibold">Description</th>
                                            <th className="py-2 px-3 font-semibold text-right w-16">Qty</th>
                                            <th className="py-2 px-3 font-semibold text-right w-32">Rate</th>
                                            <th className="py-2 pl-3 font-semibold text-right w-32">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-100">
                                        {inv.items.map((it, i) => (
                                            <tr key={i} className="align-top">
                                                <td className="py-2.5 pr-3 whitespace-pre-line">{it.description}</td>
                                                <td className="py-2.5 px-3 text-right">{it.quantity}</td>
                                                <td className="py-2.5 px-3 text-right whitespace-nowrap">{formatMoney(it.unit_price, cur)}</td>
                                                <td className="py-2.5 pl-3 text-right whitespace-nowrap">{formatMoney(Number(it.quantity) * Number(it.unit_price), cur)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </section>

                            <section className="flex justify-end">
                                <dl className="w-full sm:w-80 text-sm space-y-1">
                                    <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(t.subtotal, cur)}</dd></div>
                                    {t.discount > 0 && <div className="flex justify-between text-zinc-600"><dt>Discount</dt><dd>− {formatMoney(t.discount, cur)}</dd></div>}
                                    {Number(inv.vat_percent) > 0 && <div className="flex justify-between text-zinc-600"><dt>VAT {Number(inv.vat_percent)}%</dt><dd>{formatMoney(t.vat, cur)}</dd></div>}
                                    <div className="flex justify-between items-baseline pt-2 mt-2 border-t-2 border-zinc-900">
                                        <dt className="font-bold">Total</dt><dd className="text-2xl font-bold text-zinc-900">{formatMoney(t.total, cur)}</dd>
                                    </div>
                                    {t.paid > 0 && <div className="flex justify-between text-zinc-600"><dt>Paid</dt><dd>− {formatMoney(t.paid, cur)}</dd></div>}
                                    <div className="flex justify-between font-bold text-base"><dt>Balance due</dt><dd className={t.balance > 0 ? 'text-red-700' : 'text-green-700'}>{formatMoney(t.balance, cur)}</dd></div>
                                </dl>
                            </section>

                            {payments.length > 0 && (
                                <section>
                                    <h2 className="text-xs uppercase tracking-widest text-zinc-400 font-bold mb-2">Payments received</h2>
                                    <ul className="divide-y divide-zinc-100 border border-zinc-200 rounded-lg text-sm">
                                        {payments.map((p) => (
                                            <li key={p.id} className="flex justify-between gap-3 px-4 py-2.5">
                                                <span>{formatDay(p.paid_at)} · {p.method} <span className="text-zinc-400">({receiptRef(p)})</span></span>
                                                <span className="font-semibold whitespace-nowrap">{formatMoney(p.amount, cur)}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}

                            {t.balance > 0 && inv.status !== 'void' && BANK_DETAILS.length > 0 && (
                                <section className="rounded-lg bg-zinc-50 border border-zinc-200 p-4 text-sm">
                                    <h2 className="font-semibold mb-1">Bank transfer details</h2>
                                    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5">
                                        {BANK_DETAILS.map((b) => <div key={b.label} className="contents"><dt className="text-zinc-500">{b.label}</dt><dd>{b.value}</dd></div>)}
                                    </dl>
                                    <p className="text-xs text-zinc-500 mt-2">Please use {invoiceRef(inv)} as the payment reference.</p>
                                </section>
                            )}

                            {inv.notes && <section className="text-sm whitespace-pre-wrap rounded-lg bg-zinc-50 border border-zinc-200 p-4">{inv.notes}</section>}
                            {inv.terms && <section className="text-xs text-zinc-500 whitespace-pre-line">{inv.terms}</section>}
                        </>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3 print:hidden">
                        <a href={`https://wa.me/${BUSINESS_CONFIG.PHONE}?text=${encodeURIComponent(`Hi, about ${receipt ? receiptRef(receipt) : invoiceRef(inv)}`)}`} target="_blank" rel="noopener noreferrer"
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
