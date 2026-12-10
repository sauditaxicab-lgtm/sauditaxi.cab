import { createClient } from '@/utils/supabase/server';
import { type Company, type Invoice, type Payment, monthRange } from '@/lib/invoices';
import type { PickableBooking } from '@/components/admin/invoice/InvoiceForm';

const BOOKING_COLS = 'id, name, phone, email, date, time, pickup_location, destination, vehicle, quote_total, add_vat, deposit_paid, trip_cost, currency, status, invoice_id';

/** Companies plus the priced bookings not yet on another invoice. */
export async function invoiceFormData(invoiceId?: string) {
    const supabase = await createClient();
    const [{ data: companies }, { data: bookings }] = await Promise.all([
        supabase.from('companies').select('*').order('name'),
        supabase.from('bookings').select(BOOKING_COLS).gt('quote_total', 0).neq('status', 'cancelled').order('created_at', { ascending: false }).limit(500),
    ]);
    const free = ((bookings || []) as (PickableBooking & { invoice_id: string | null })[])
        .filter((b) => !b.invoice_id || b.invoice_id === invoiceId);
    return { companies: (companies || []) as Company[], bookings: free };
}

export type ReportPayment = Payment & { invoice: Pick<Invoice, 'invoice_number' | 'currency' | 'customer_name' | 'company_id'> | null };

/** Everything the monthly report and its CSV exports need. */
export async function reportData(m?: string | null) {
    const range = monthRange(m);
    const supabase = await createClient();
    const [inv, pay, all, comps] = await Promise.all([
        supabase.from('invoices').select('*').gte('issue_date', range.start).lt('issue_date', range.next)
            .not('status', 'in', '(draft,void)').order('invoice_number'),
        supabase.from('payments').select('*, invoice:invoices(invoice_number, currency, customer_name, company_id)')
            .gte('paid_at', range.start).lt('paid_at', range.next).order('paid_at').order('receipt_number'),
        supabase.from('invoices').select('id, status, due_date, items, discount, vat_percent, amount_paid, currency').in('status', ['issued', 'partial']),
        supabase.from('companies').select('id, name'),
    ]);
    return {
        range,
        error: inv.error || pay.error,
        invoices: (inv.data || []) as Invoice[],
        payments: (pay.data || []) as ReportPayment[],
        open: (all.data || []) as Pick<Invoice, 'id' | 'status' | 'due_date' | 'items' | 'discount' | 'vat_percent' | 'amount_paid' | 'currency'>[],
        companies: new Map((comps.data || []).map((c) => [c.id as string, c.name as string])),
    };
}
