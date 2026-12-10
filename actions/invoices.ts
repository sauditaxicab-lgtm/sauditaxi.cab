'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';
import { sendEmail } from '@/lib/email';
import {
    type Invoice, type InvoiceInput, type Payment, type Company,
    invoiceTotals, statusFromPayments, round2, receiptRef, formatMoney,
} from '@/lib/invoices';
import { invoiceEmail, receiptEmail } from '@/lib/invoice-emails';
import { bookingRef, bookingTotals, formatTripDate, type AdminBooking } from '@/lib/booking-admin';

type Result<T = object> = ({ success: true } & T) | { success: false; error: string };

const errMsg = (err: unknown) =>
    err && typeof err === 'object' && 'message' in err ? String((err as { message: unknown }).message) : String(err);

async function admin() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return user ? supabase : null;
}
type Supa = NonNullable<Awaited<ReturnType<typeof admin>>>;

const touch = (id?: string) => {
    revalidatePath('/admin/invoices');
    if (id) revalidatePath(`/admin/invoices/${id}`);
    revalidatePath('/admin/reports');
    revalidatePath('/admin/bookings');
};

function clean(input: InvoiceInput) {
    const str = (v: string | null | undefined) => (v && String(v).trim()) || null;
    const items = (input.items || [])
        .map((i) => ({
            description: String(i.description || '').trim(),
            quantity: round2(i.quantity) || 1,
            unit_price: round2(i.unit_price),
            booking_id: i.booking_id || null,
        }))
        .filter((i) => i.description || i.unit_price);
    const row = {
        company_id: input.company_id || null,
        customer_name: str(input.customer_name),
        customer_phone: str(input.customer_phone),
        customer_email: str(input.customer_email),
        customer_address: str(input.customer_address),
        customer_vat: str(input.customer_vat),
        issue_date: input.issue_date || new Date().toISOString().slice(0, 10),
        due_date: input.due_date || null,
        currency: str(input.currency) || 'SAR',
        items,
        discount: round2(input.discount),
        vat_percent: round2(input.vat_percent),
        notes: str(input.notes),
        terms: str(input.terms),
    };
    return { ...row, total: invoiceTotals(row).total };
}

const bookingIdsOf = (items: { booking_id?: string | null }[]) =>
    [...new Set(items.map((i) => i.booking_id).filter(Boolean) as string[])];

/** Points each billed booking at this invoice, and frees bookings removed from it. */
async function linkBookings(supabase: Supa, invoiceId: string, ids: string[]) {
    await supabase.from('bookings').update({ invoice_id: null }).eq('invoice_id', invoiceId);
    if (ids.length) await supabase.from('bookings').update({ invoice_id: invoiceId }).in('id', ids);
}

async function recalc(supabase: Supa, invoiceId: string) {
    const { data: inv } = await supabase.from('invoices').select('*').eq('id', invoiceId).single<Invoice>();
    if (!inv) return;
    const { data: pays } = await supabase.from('payments').select('amount').eq('invoice_id', invoiceId);
    const paid = round2((pays || []).reduce((s, p) => s + Number(p.amount), 0));
    const patch: Record<string, unknown> = { amount_paid: paid, updated_at: new Date().toISOString() };
    if (inv.status !== 'draft' && inv.status !== 'void') patch.status = statusFromPayments(Number(inv.total), paid);
    await supabase.from('invoices').update(patch).eq('id', invoiceId);

    // Keep the bookings' payment status in step with the invoice.
    if (inv.status !== 'draft' && inv.status !== 'void') {
        const status = patch.status === 'paid' ? 'paid' : paid > 0 ? 'partial' : 'unpaid';
        await supabase.from('bookings').update({ payment_status: status }).eq('invoice_id', invoiceId);
    }
}

export async function saveInvoice(id: string | null, input: InvoiceInput): Promise<Result<{ id: string }>> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    const row = clean(input);
    if (!row.items.length) return { success: false, error: 'Add at least one line.' };
    if (!row.company_id && !row.customer_name && !row.customer_phone) return { success: false, error: 'Choose a company or enter the customer name.' };

    try {
        // A booking may only be on one invoice.
        const ids = bookingIdsOf(row.items);
        if (ids.length) {
            const { data: taken } = await supabase.from('bookings').select('id, invoice_id').in('id', ids).not('invoice_id', 'is', null);
            const clash = (taken || []).filter((b) => b.invoice_id !== id);
            if (clash.length) return { success: false, error: `${clash.length} booking(s) are already on another invoice.` };
        }

        const res = id
            ? await supabase.from('invoices').update({ ...row, updated_at: new Date().toISOString() }).eq('id', id).select('id').single()
            : await supabase.from('invoices').insert([row]).select('id').single();
        if (res.error) throw res.error;
        const invoiceId = String(res.data.id);
        await linkBookings(supabase, invoiceId, ids);
        await recalc(supabase, invoiceId);
        touch(invoiceId);
        return { success: true, id: invoiceId };
    } catch (err) {
        return { success: false, error: errMsg(err) };
    }
}

/** Builds an invoice from one booking and returns its id (or the existing one). */
export async function invoiceFromBooking(bookingId: string): Promise<Result<{ id: string }>> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    const { data: b } = await supabase.from('bookings').select('*').eq('id', bookingId).single<AdminBooking & { invoice_id: string | null }>();
    if (!b) return { success: false, error: 'Booking not found' };
    if (b.invoice_id) return { success: true, id: b.invoice_id };
    const t = bookingTotals(b);
    if (!t.hasPrice) return { success: false, error: 'Set the booking price first.' };

    const today = new Date().toISOString().slice(0, 10);
    const res = await saveInvoice(null, {
        company_id: null,
        customer_name: b.name, customer_phone: b.phone, customer_email: b.email, customer_address: null, customer_vat: null,
        issue_date: today, due_date: b.date && /^\d{4}-\d{2}-\d{2}/.test(b.date) ? b.date.slice(0, 10) : today,
        currency: b.currency || 'SAR',
        items: [{
            description: `${bookingRef(b)} · ${formatTripDate(b.date, b.time)} · ${b.pickup_location} → ${b.destination}${b.vehicle ? ` · ${b.vehicle}` : ''}`,
            quantity: 1, unit_price: t.base, booking_id: String(b.id),
        }],
        discount: 0, vat_percent: b.add_vat ? 15 : 0, notes: null, terms: null,
    });
    if (!res.success) return res;

    // A deposit already taken on the booking becomes the first payment.
    if (t.deposit > 0) {
        await supabase.from('payments').insert([{ invoice_id: res.id, amount: t.deposit, method: 'Deposit', reference: bookingRef(b) }]);
    }
    return res;
}

/**
 * One-click flow from a booking: makes (or reuses) its numbered invoice, issues it,
 * and optionally confirms the booking and emails the invoice to the customer.
 */
export async function bookingInvoice(bookingId: string, opts: { confirm?: boolean; email?: boolean; cc?: string } = {}):
    Promise<Result<{ id: string; token: string; emailed: boolean; emailError?: string }>> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    try {
        const made = await invoiceFromBooking(bookingId);
        if (!made.success) return made;
        const { data: inv } = await supabase.from('invoices').select('id, token, status, invoice_number').eq('id', made.id).single();
        if (!inv) return { success: false, error: 'Invoice not found' };
        if (inv.status === 'void') return { success: false, error: 'This booking\'s invoice is void. Open it to restore it.' };
        if (inv.status === 'draft') {
            await supabase.from('invoices').update({ status: 'issued', issued_at: new Date().toISOString() }).eq('id', inv.id);
            await recalc(supabase, inv.id);
        }

        const { data: b } = await supabase.from('bookings').select('status, activity').eq('id', bookingId).single();
        const log: string[] = [];
        const patch: Record<string, unknown> = {};
        if (opts.confirm && b && ['pending', 'quoted', 'accepted', null, ''].includes(b.status)) {
            patch.status = 'confirmed';
            log.push('✅ Booking confirmed');
        }

        let emailed = false;
        let emailError: string | undefined;
        if (opts.email) {
            const sent = await sendInvoiceEmail(inv.id, opts.cc);
            emailed = sent.success;
            if (!sent.success) emailError = sent.error;
            log.push(sent.success ? `📧 Invoice INV-${inv.invoice_number} emailed` : `❌ Invoice INV-${inv.invoice_number} email FAILED (${sent.error})`);
        }
        if (log.length && b) {
            const now = new Date().toISOString();
            await supabase.from('bookings').update({
                ...patch, updated_at: now,
                activity: [...((b.activity as unknown[]) || []), ...log.map((text) => ({ at: now, text }))],
            }).eq('id', bookingId);
        }
        touch(inv.id);
        revalidatePath(`/admin/bookings/${bookingId}`);
        return { success: true, id: String(inv.id), token: String(inv.token), emailed, emailError };
    } catch (err) {
        return { success: false, error: errMsg(err) };
    }
}

export async function setInvoiceStatus(id: string, action: 'issue' | 'void' | 'draft'): Promise<Result> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (action === 'issue') { patch.status = 'issued'; patch.issued_at = new Date().toISOString(); }
    if (action === 'void') patch.status = 'void';
    if (action === 'draft') patch.status = 'draft';
    const { error } = await supabase.from('invoices').update(patch).eq('id', id);
    if (error) return { success: false, error: error.message };
    if (action === 'void') await supabase.from('bookings').update({ invoice_id: null }).eq('invoice_id', id);
    if (action === 'issue') await recalc(supabase, id);
    touch(id);
    return { success: true };
}

export async function deleteInvoice(id: string): Promise<Result> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    const { count } = await supabase.from('payments').select('*', { count: 'exact', head: true }).eq('invoice_id', id);
    if (count) return { success: false, error: 'This invoice has payments. Void it instead of deleting.' };
    await supabase.from('bookings').update({ invoice_id: null }).eq('invoice_id', id);
    const { error } = await supabase.from('invoices').delete().eq('id', id);
    if (error) return { success: false, error: error.message };
    touch();
    return { success: true };
}

export async function addPayment(invoiceId: string, input: { amount: number; method: string; paid_at: string; reference?: string; notes?: string }): Promise<Result<{ paymentId: string }>> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    const amount = round2(input.amount);
    if (!(amount > 0)) return { success: false, error: 'Enter an amount greater than 0.' };

    const { data: inv } = await supabase.from('invoices').select('*').eq('id', invoiceId).single<Invoice>();
    if (!inv) return { success: false, error: 'Invoice not found' };
    if (inv.status === 'void') return { success: false, error: 'This invoice is void.' };
    const { balance } = invoiceTotals(inv);
    if (amount > balance + 0.009) return { success: false, error: `Amount is more than the balance due (${formatMoney(balance, inv.currency)}).` };

    const { data, error } = await supabase.from('payments').insert([{
        invoice_id: invoiceId, amount, method: input.method || 'Cash',
        paid_at: input.paid_at || new Date().toISOString().slice(0, 10),
        reference: input.reference?.trim() || null, notes: input.notes?.trim() || null,
    }]).select('id').single();
    if (error) return { success: false, error: error.message };

    // Recording a payment on a draft issues it.
    if (inv.status === 'draft') await supabase.from('invoices').update({ status: 'issued', issued_at: new Date().toISOString() }).eq('id', invoiceId);
    await recalc(supabase, invoiceId);
    touch(invoiceId);
    return { success: true, paymentId: String(data.id) };
}

export async function deletePayment(paymentId: string): Promise<Result> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    const { data: p } = await supabase.from('payments').select('invoice_id').eq('id', paymentId).single();
    if (!p) return { success: false, error: 'Payment not found' };
    const { error } = await supabase.from('payments').delete().eq('id', paymentId);
    if (error) return { success: false, error: error.message };
    await recalc(supabase, p.invoice_id);
    touch(p.invoice_id);
    return { success: true };
}

async function loadFull(supabase: Supa, invoiceId: string) {
    const { data: inv } = await supabase.from('invoices').select('*').eq('id', invoiceId).single<Invoice>();
    if (!inv) throw new Error('Invoice not found');
    const company = inv.company_id
        ? (await supabase.from('companies').select('*').eq('id', inv.company_id).single<Company>()).data
        : null;
    return { inv, company };
}

const recipient = (inv: Invoice, company: Company | null) => inv.customer_email || company?.email || '';

export async function sendInvoiceEmail(invoiceId: string, cc?: string): Promise<Result> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    try {
        const { inv, company } = await loadFull(supabase, invoiceId);
        const to = recipient(inv, company);
        if (!to) return { success: false, error: 'Add the customer or company email first.' };
        if (inv.status === 'draft') {
            await supabase.from('invoices').update({ status: 'issued', issued_at: new Date().toISOString() }).eq('id', invoiceId);
            inv.status = 'issued';
            await recalc(supabase, invoiceId);
        }
        const ccList = (cc || '').split(',').map((s) => s.trim()).filter((s) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s));
        const { subject, html } = invoiceEmail(inv, company);
        const res = await sendEmail({ to: [to, ...ccList], subject, html, replyTo: 'info@sauditaxi.cab' });
        if (!res.success) return { success: false, error: 'Email failed: ' + errMsg(res.error) };
        touch(invoiceId);
        return { success: true };
    } catch (err) {
        return { success: false, error: errMsg(err) };
    }
}

export async function sendReceiptEmail(paymentId: string): Promise<Result> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    try {
        const { data: p } = await supabase.from('payments').select('*').eq('id', paymentId).single<Payment>();
        if (!p) return { success: false, error: 'Payment not found' };
        const { inv, company } = await loadFull(supabase, p.invoice_id);
        const to = recipient(inv, company);
        if (!to) return { success: false, error: 'Add the customer or company email first.' };
        const { subject, html } = receiptEmail(inv, company, p);
        const res = await sendEmail({ to, subject, html, replyTo: 'info@sauditaxi.cab' });
        return res.success ? { success: true } : { success: false, error: `Email failed for ${receiptRef(p)}: ${errMsg(res.error)}` };
    } catch (err) {
        return { success: false, error: errMsg(err) };
    }
}

// ---------------------------------------------------------------- companies

export async function saveCompany(input: Partial<Company> & { name: string }): Promise<Result<{ id: string }>> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    if (!input.name?.trim()) return { success: false, error: 'Company name is required.' };
    const str = (v?: string | null) => (v && v.trim()) || null;
    const row = {
        name: input.name.trim(), contact_name: str(input.contact_name), phone: str(input.phone), email: str(input.email),
        address: str(input.address), vat_number: str(input.vat_number), notes: str(input.notes),
    };
    const res = input.id
        ? await supabase.from('companies').update(row).eq('id', input.id).select('id').single()
        : await supabase.from('companies').insert([row]).select('id').single();
    if (res.error) return { success: false, error: res.error.message };
    revalidatePath('/admin/companies');
    return { success: true, id: String(res.data.id) };
}

export async function deleteCompany(id: string): Promise<Result> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    const { count } = await supabase.from('invoices').select('id', { count: 'exact', head: true }).eq('company_id', id);
    if (count) return { success: false, error: `This company has ${count} invoice(s) and cannot be deleted.` };
    const { error } = await supabase.from('companies').delete().eq('id', id);
    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/companies');
    return { success: true };
}
