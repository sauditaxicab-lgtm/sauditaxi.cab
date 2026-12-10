import Link from 'next/link';
import { Plus, FileText } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import {
    type Invoice, type Company, invoiceTotals, invoiceRef, formatMoney, formatDay, displayStatus, STATUS_STYLES, billedTo, todayISO,
} from '@/lib/invoices';

export const revalidate = 0;

const FILTERS = [
    { key: 'all', label: 'All' },
    { key: 'unpaid', label: 'Unpaid' },
    { key: 'overdue', label: 'Overdue' },
    { key: 'paid', label: 'Paid' },
    { key: 'draft', label: 'Drafts' },
    { key: 'void', label: 'Void' },
];

function matches(i: Invoice, f: string) {
    const s = displayStatus(i);
    if (f === 'all') return true;
    if (f === 'unpaid') return s === 'issued' || s === 'partial' || s === 'overdue';
    return s === f;
}

export default async function InvoicesPage({ searchParams }: { searchParams: Promise<{ f?: string; q?: string }> }) {
    const { f = 'all', q = '' } = await searchParams;
    const supabase = await createClient();
    const [{ data, error }, { data: comps }] = await Promise.all([
        supabase.from('invoices').select('*').order('invoice_number', { ascending: false }),
        supabase.from('companies').select('id, name'),
    ]);
    const companies = new Map((comps || []).map((c) => [c.id, c as Pick<Company, 'id' | 'name'>]));
    const all = (data || []) as Invoice[];
    const term = q.trim().toLowerCase();
    const list = all.filter((i) => matches(i, f) && (!term ||
        [invoiceRef(i), i.customer_name, i.customer_phone, i.customer_email, companies.get(i.company_id || '')?.name]
            .some((v) => v?.toLowerCase().includes(term))));

    const live = all.filter((i) => i.status !== 'void' && i.status !== 'draft');
    const outstanding = live.reduce((s, i) => s + invoiceTotals(i).balance, 0);
    const overdue = live.filter((i) => displayStatus(i) === 'overdue');
    const month = todayISO().slice(0, 7);
    const invoicedThisMonth = live.filter((i) => i.issue_date.startsWith(month)).reduce((s, i) => s + Number(i.total), 0);
    const count = (key: string) => all.filter((i) => matches(i, key)).length;

    const tab = (active: boolean) =>
        `px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${active ? 'bg-luxury-black text-white border-luxury-black' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'}`;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold font-serif text-gray-900">Invoices</h1>
                    <p className="text-gray-500">Bill customers and companies, record payments and send receipts.</p>
                </div>
                <Link href="/admin/invoices/new" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-luxury-gold text-black text-sm font-bold hover:bg-luxury-gold/90"><Plus className="w-4 h-4" /> New Invoice</Link>
            </div>

            {error ? (
                <div className="rounded-xl border border-orange-200 bg-orange-50 p-5 text-sm text-orange-900">
                    The invoices tables are not set up yet. Run <code className="bg-white px-1 rounded">supabase/invoices.sql</code> in Supabase → SQL Editor, then reload.
                    <div className="text-xs mt-1 text-orange-700">{error.message}</div>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                            { label: 'Outstanding', value: formatMoney(outstanding), href: '/admin/invoices?f=unpaid' },
                            { label: 'Overdue', value: `${overdue.length} · ${formatMoney(overdue.reduce((s, i) => s + invoiceTotals(i).balance, 0))}`, href: '/admin/invoices?f=overdue', warn: overdue.length > 0 },
                            { label: 'Invoiced this month', value: formatMoney(invoicedThisMonth), href: '/admin/reports' },
                            { label: 'Drafts', value: String(count('draft')), href: '/admin/invoices?f=draft' },
                        ].map((s) => (
                            <Link key={s.label} href={s.href} className={`bg-white rounded-xl border p-4 hover:shadow-md transition-shadow ${s.warn ? 'border-red-200' : 'border-gray-200'}`}>
                                <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold">{s.label}</div>
                                <div className={`text-xl font-bold mt-1 ${s.warn ? 'text-red-700' : 'text-gray-900'}`}>{s.value}</div>
                            </Link>
                        ))}
                    </div>

                    <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
                        <div className="flex flex-wrap gap-2">
                            {FILTERS.map((x) => (
                                <Link key={x.key} href={`/admin/invoices?f=${x.key}${q ? `&q=${encodeURIComponent(q)}` : ''}`} className={tab(f === x.key)}>
                                    {x.label} <span className="opacity-60 ml-1">{count(x.key)}</span>
                                </Link>
                            ))}
                        </div>
                        <form className="md:w-80">
                            <input type="hidden" name="f" value={f} />
                            <input name="q" defaultValue={q} type="search" placeholder="Search number, customer, company…" className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-1 focus:ring-luxury-gold" />
                        </form>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
                                    <tr>
                                        <th className="px-4 py-3 font-medium">Invoice</th>
                                        <th className="px-4 py-3 font-medium">Billed to</th>
                                        <th className="px-4 py-3 font-medium hidden md:table-cell">Due</th>
                                        <th className="px-4 py-3 font-medium text-right">Total</th>
                                        <th className="px-4 py-3 font-medium text-right hidden sm:table-cell">Balance</th>
                                        <th className="px-4 py-3 font-medium">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {list.map((i) => {
                                        const t = invoiceTotals(i);
                                        const st = STATUS_STYLES[displayStatus(i)];
                                        const company = companies.get(i.company_id || '');
                                        return (
                                            <tr key={i.id} className="hover:bg-gray-50">
                                                <td className="px-4 py-3">
                                                    <Link href={`/admin/invoices/${i.id}`} className="font-semibold text-gray-900 hover:text-luxury-gold">{invoiceRef(i)}</Link>
                                                    <div className="text-xs text-gray-500">{formatDay(i.issue_date)}</div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="font-medium">{billedTo(i, company)}</div>
                                                    <div className="text-xs text-gray-500">{company ? i.customer_name : i.customer_phone || i.customer_email}</div>
                                                </td>
                                                <td className="px-4 py-3 hidden md:table-cell text-gray-600">{formatDay(i.due_date) || '—'}</td>
                                                <td className="px-4 py-3 text-right font-medium whitespace-nowrap">{formatMoney(t.total, i.currency)}</td>
                                                <td className="px-4 py-3 text-right whitespace-nowrap hidden sm:table-cell">{t.balance ? formatMoney(t.balance, i.currency) : '—'}</td>
                                                <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase whitespace-nowrap ${st.cls}`}>{st.label}</span></td>
                                            </tr>
                                        );
                                    })}
                                    {list.length === 0 && (
                                        <tr><td colSpan={6} className="p-12 text-center text-gray-500">
                                            <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                                            {all.length === 0 ? 'No invoices yet. Create one here, or use "Create Invoice" on a booking.' : 'No invoices match this filter.'}
                                        </td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
