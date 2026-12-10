import { createClient } from '@/utils/supabase/server';
import CompaniesManager, { type CompanyRow } from '@/components/admin/CompaniesManager';
import { type Company, type Invoice, invoiceTotals } from '@/lib/invoices';

export const revalidate = 0;

export default async function CompaniesPage() {
    const supabase = await createClient();
    const [{ data, error }, { data: invs }] = await Promise.all([
        supabase.from('companies').select('*').order('name'),
        supabase.from('invoices').select('company_id, status, items, discount, vat_percent, amount_paid').not('company_id', 'is', null),
    ]);

    const rows: CompanyRow[] = ((data || []) as Company[]).map((c) => {
        const mine = ((invs || []) as Pick<Invoice, 'company_id' | 'status' | 'items' | 'discount' | 'vat_percent' | 'amount_paid'>[])
            .filter((i) => i.company_id === c.id);
        const outstanding = mine
            .filter((i) => i.status === 'issued' || i.status === 'partial')
            .reduce((s, i) => s + invoiceTotals(i).balance, 0);
        return { ...c, invoiceCount: mine.filter((i) => i.status !== 'void').length, outstanding };
    });

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl md:text-3xl font-bold font-serif text-gray-900">Companies</h1>
                <p className="text-gray-500">Hotels, travel agents and corporate clients you invoice (B2B).</p>
            </div>
            {error ? (
                <div className="rounded-xl border border-orange-200 bg-orange-50 p-5 text-sm text-orange-900">
                    The companies table is not set up yet. Run <code className="bg-white px-1 rounded">supabase/invoices.sql</code> in Supabase → SQL Editor, then reload.
                </div>
            ) : (
                <CompaniesManager companies={rows} />
            )}
        </div>
    );
}
