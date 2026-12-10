import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import InvoiceForm from '@/components/admin/invoice/InvoiceForm';
import InvoicePanel from '@/components/admin/invoice/InvoicePanel';
import { invoiceFormData } from '@/lib/invoice-data';
import { type Invoice, type Payment, invoiceRef } from '@/lib/invoices';

export const revalidate = 0;

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = await createClient();
    const [{ data }, { data: payments }, form] = await Promise.all([
        supabase.from('invoices').select('*').eq('id', id).single(),
        supabase.from('payments').select('*').eq('invoice_id', id).order('paid_at').order('receipt_number'),
        invoiceFormData(id),
    ]);
    if (!data) notFound();
    const inv = data as Invoice;
    const company = form.companies.find((c) => c.id === inv.company_id) || null;
    // Once money has been fully taken (or the invoice is void) the figures are frozen.
    const locked = inv.status === 'paid' || inv.status === 'void';

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <Link href="/admin/invoices" className="p-2 hover:bg-gray-200 rounded-full" aria-label="Back to invoices"><ArrowLeft className="w-5 h-5" /></Link>
                <h1 className="text-2xl md:text-3xl font-bold font-serif text-gray-900">Invoice {invoiceRef(inv)}</h1>
            </div>
            <div className="grid xl:grid-cols-[1fr_340px] gap-6 items-start">
                <div className="order-2 xl:order-1 min-w-0">
                    <InvoiceForm key={inv.updated_at} invoiceId={inv.id} initial={inv} companies={form.companies} bookings={form.bookings} locked={locked} />
                </div>
                <div className="order-1 xl:order-2">
                    <InvoicePanel invoice={inv} payments={(payments || []) as Payment[]} company={company} />
                </div>
            </div>
        </div>
    );
}
