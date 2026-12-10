import Link from 'next/link';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { reportData } from '@/lib/invoice-data';
import { invoiceTotals, formatMoney, round2, todayISO, isOverdue } from '@/lib/invoices';
import { bookingTotals, type AdminBooking } from '@/lib/booking-admin';

export const revalidate = 0;

function Stat({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: 'good' | 'bad' }) {
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold">{label}</div>
            <div className={`text-xl font-bold mt-1 ${tone === 'good' ? 'text-green-700' : tone === 'bad' ? 'text-red-700' : 'text-gray-900'}`}>{value}</div>
            {sub && <div className="text-xs text-gray-500 mt-0.5">{sub}</div>}
        </div>
    );
}

function Bars({ title, rows, empty }: { title: string; rows: { label: string; value: number; sub?: string }[]; empty: string }) {
    const max = Math.max(...rows.map((r) => r.value), 1);
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="font-bold text-gray-900 mb-4">{title}</h2>
            {rows.length === 0 ? <p className="text-sm text-gray-500">{empty}</p> : (
                <ul className="space-y-3">
                    {rows.map((r) => (
                        <li key={r.label}>
                            <div className="flex justify-between text-sm mb-1 gap-3">
                                <span className="truncate">{r.label}{r.sub && <span className="text-gray-400 ml-1">· {r.sub}</span>}</span>
                                <span className="font-semibold whitespace-nowrap">{formatMoney(r.value)}</span>
                            </div>
                            <div className="h-2 rounded-full bg-gray-100 overflow-hidden"><div className="h-full bg-luxury-gold rounded-full" style={{ width: `${(r.value / max) * 100}%` }} /></div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
    const { m } = await searchParams;
    const supabase = await createClient();
    const [d, { data: bookingRows }] = await Promise.all([
        reportData(m),
        supabase.from('bookings').select('id, date, status, quote_total, add_vat, deposit_paid, trip_cost').gt('quote_total', 0).neq('status', 'cancelled').limit(5000),
    ]);
    const { range } = d;

    const invoiced = round2(d.invoices.reduce((s, i) => s + invoiceTotals(i).total, 0));
    const vat = round2(d.invoices.reduce((s, i) => s + invoiceTotals(i).vat, 0));
    const collected = round2(d.payments.reduce((s, p) => s + Number(p.amount), 0));
    const outstanding = round2(d.open.reduce((s, i) => s + invoiceTotals(i).balance, 0));
    const overdue = round2(d.open.filter(isOverdue).reduce((s, i) => s + invoiceTotals(i).balance, 0));

    const byMethod = new Map<string, number>();
    d.payments.forEach((p) => byMethod.set(p.method, (byMethod.get(p.method) || 0) + Number(p.amount)));

    const byClient = new Map<string, { value: number; count: number }>();
    d.invoices.forEach((i) => {
        const name = (i.company_id && d.companies.get(i.company_id)) || i.customer_name || 'Walk-in customer';
        const cur = byClient.get(name) || { value: 0, count: 0 };
        byClient.set(name, { value: cur.value + invoiceTotals(i).total, count: cur.count + 1 });
    });

    const trips = ((bookingRows || []) as Pick<AdminBooking, 'id' | 'date' | 'status' | 'quote_total' | 'add_vat' | 'deposit_paid' | 'trip_cost'>[])
        .filter((b) => String(b.date || '').startsWith(range.month))
        .map((b) => bookingTotals(b));
    const tripRevenue = round2(trips.reduce((s, t) => s + t.base, 0));
    const costed = trips.filter((t) => t.profit != null);
    const tripProfit = round2(costed.reduce((s, t) => s + (t.profit || 0), 0));
    const costedRevenue = costed.reduce((s, t) => s + t.base, 0);

    const isCurrent = range.month === todayISO().slice(0, 7);
    const navBtn = 'p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50';
    const dl = 'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-medium hover:bg-gray-50';

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold font-serif text-gray-900">Reports</h1>
                    <p className="text-gray-500">Monthly invoicing, collections and trip profit.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/admin/reports?m=${range.prev}`} className={navBtn} aria-label="Previous month"><ChevronLeft className="w-4 h-4" /></Link>
                    <form className="flex">
                        <input type="month" name="m" defaultValue={range.month} className="px-3 py-1.5 border border-gray-200 rounded-lg bg-white text-sm" aria-label="Month" />
                        <button className="ml-1 px-3 rounded-lg bg-luxury-black text-white text-sm">Go</button>
                    </form>
                    {!isCurrent && <Link href={`/admin/reports?m=${range.nextMonth}`} className={navBtn} aria-label="Next month"><ChevronRight className="w-4 h-4" /></Link>}
                </div>
            </div>

            {d.error ? (
                <div className="rounded-xl border border-orange-200 bg-orange-50 p-5 text-sm text-orange-900">
                    The invoices tables are not set up yet. Run <code className="bg-white px-1 rounded">supabase/invoices.sql</code> in Supabase → SQL Editor, then reload.
                </div>
            ) : (
                <>
                    <h2 className="text-lg font-bold text-gray-900">{range.label}</h2>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <Stat label="Invoiced" value={formatMoney(invoiced)} sub={`${d.invoices.length} invoice${d.invoices.length === 1 ? '' : 's'}${vat ? ` · VAT ${formatMoney(vat)}` : ''}`} />
                        <Stat label="Collected" value={formatMoney(collected)} sub={`${d.payments.length} payment${d.payments.length === 1 ? '' : 's'}`} tone="good" />
                        <Stat label="Outstanding (all time)" value={formatMoney(outstanding)} sub={overdue ? `${formatMoney(overdue)} overdue` : 'Nothing overdue'} tone={overdue ? 'bad' : undefined} />
                        <Stat
                            label="Trip profit"
                            value={costed.length ? formatMoney(tripProfit) : '—'}
                            sub={costed.length
                                ? `${costed.length} of ${trips.length} trips costed · ${costedRevenue ? Math.round((tripProfit / costedRevenue) * 100) : 0}% margin`
                                : `${trips.length} trips · ${formatMoney(tripRevenue)} — add driver cost to see profit`}
                            tone={costed.length ? (tripProfit >= 0 ? 'good' : 'bad') : undefined}
                        />
                    </div>

                    <div className="grid lg:grid-cols-2 gap-6">
                        <Bars title="Collected by payment method" empty="No payments recorded this month."
                            rows={[...byMethod].map(([label, value]) => ({ label, value: round2(value) })).sort((a, b) => b.value - a.value)} />
                        <Bars title="Top clients (invoiced)" empty="No invoices issued this month."
                            rows={[...byClient].map(([label, v]) => ({ label, value: round2(v.value), sub: `${v.count} inv` })).sort((a, b) => b.value - a.value).slice(0, 8)} />
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <h2 className="font-bold text-gray-900">Export for your accountant</h2>
                            <p className="text-sm text-gray-500">CSV files open in Excel / Google Sheets.</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <a href={`/admin/reports/export/?type=invoices&m=${range.month}`} className={dl}><Download className="w-4 h-4" /> Invoices</a>
                            <a href={`/admin/reports/export/?type=payments&m=${range.month}`} className={dl}><Download className="w-4 h-4" /> Payments</a>
                        </div>
                    </div>
                    <p className="text-xs text-gray-400">Amounts are summed as entered; invoices in other currencies are not converted.</p>
                </>
            )}
        </div>
    );
}
