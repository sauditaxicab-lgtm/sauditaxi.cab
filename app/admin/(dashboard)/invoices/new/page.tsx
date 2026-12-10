import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import InvoiceForm from '@/components/admin/invoice/InvoiceForm';
import { invoiceFormData } from '@/lib/invoice-data';
import { type InvoiceInput, DEFAULT_INVOICE_TERMS, todayISO, addDays } from '@/lib/invoices';

export const revalidate = 0;

export default async function NewInvoicePage({ searchParams }: { searchParams: Promise<{ company?: string }> }) {
    const { company } = await searchParams;
    const { companies, bookings } = await invoiceFormData();
    const c = companies.find((x) => x.id === company);
    const today = todayISO();

    const initial: InvoiceInput = {
        company_id: c?.id || null,
        customer_name: c?.contact_name || '',
        customer_phone: c?.phone || '',
        customer_email: c?.email || '',
        customer_address: '',
        customer_vat: '',
        issue_date: today,
        due_date: addDays(today, c ? 15 : 0),
        currency: 'SAR',
        items: [{ description: '', quantity: 1, unit_price: 0 }],
        discount: 0,
        vat_percent: 0,
        notes: '',
        terms: DEFAULT_INVOICE_TERMS,
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <Link href="/admin/invoices" className="p-2 hover:bg-gray-200 rounded-full" aria-label="Back to invoices"><ArrowLeft className="w-5 h-5" /></Link>
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold font-serif text-gray-900">New Invoice</h1>
                    <p className="text-sm text-gray-500">Tip: choose a company, then use “Add bookings” to bill several trips on one invoice.</p>
                </div>
            </div>
            <InvoiceForm initial={initial} companies={companies} bookings={bookings} />
        </div>
    );
}
