import { BUSINESS_CONFIG } from '@/lib/constants';
import { round2, formatMoney } from '@/lib/booking-admin';

export { round2, formatMoney };

export type InvoiceStatus = 'draft' | 'issued' | 'partial' | 'paid' | 'void';

export interface InvoiceItem {
    description: string;
    quantity: number;
    unit_price: number;
    booking_id?: string | null;
}

export interface Company {
    id: string;
    name: string;
    contact_name: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    vat_number: string | null;
    notes: string | null;
    created_at: string;
}

export interface Payment {
    id: string;
    receipt_number: number;
    invoice_id: string;
    amount: number;
    method: string;
    paid_at: string;
    reference: string | null;
    notes: string | null;
    created_at: string;
}

export interface Invoice {
    id: string;
    invoice_number: number;
    token: string;
    status: InvoiceStatus;
    company_id: string | null;
    customer_name: string | null;
    customer_phone: string | null;
    customer_email: string | null;
    customer_address: string | null;
    customer_vat: string | null;
    issue_date: string;
    due_date: string | null;
    currency: string;
    items: InvoiceItem[];
    discount: number;
    vat_percent: number;
    total: number;
    amount_paid: number;
    notes: string | null;
    terms: string | null;
    created_at: string;
    updated_at: string;
    issued_at: string | null;
}

export type InvoiceInput = Pick<Invoice,
    | 'company_id' | 'customer_name' | 'customer_phone' | 'customer_email' | 'customer_address' | 'customer_vat'
    | 'issue_date' | 'due_date' | 'currency' | 'items' | 'discount' | 'vat_percent' | 'notes' | 'terms'>;

export const PAYMENT_METHODS = ['Cash', 'Bank Transfer', 'Credit Card', 'Online Payment', 'Cheque', 'Other'];

export const DEFAULT_INVOICE_TERMS = [
    'Payment is due by the due date shown above.',
    'Prices are per vehicle and include fuel, driver and tolls.',
].join('\n');

/** Optional bank details printed on invoices. Leave empty to hide. */
export const BANK_DETAILS: { label: string; value: string }[] = [
    // { label: 'Bank', value: 'Al Rajhi Bank' },
    // { label: 'Account name', value: 'Saudi Taxi' },
    // { label: 'IBAN', value: 'SA00 0000 0000 0000 0000 0000' },
];

export function invoiceTotals(i: Pick<InvoiceInput, 'items' | 'discount' | 'vat_percent'> & { amount_paid?: number }) {
    const subtotal = round2((i.items || []).reduce((s, it) => s + (Number(it.quantity) || 0) * (Number(it.unit_price) || 0), 0));
    const discount = Math.min(round2(i.discount), subtotal);
    const taxable = round2(subtotal - discount);
    const vat = round2(taxable * (Number(i.vat_percent) || 0) / 100);
    const total = round2(taxable + vat);
    const paid = round2(i.amount_paid || 0);
    return { subtotal, discount, taxable, vat, total, paid, balance: round2(Math.max(total - paid, 0)) };
}

/** Payment-driven status for an issued invoice. */
export function statusFromPayments(total: number, paid: number): InvoiceStatus {
    if (paid <= 0) return 'issued';
    return round2(paid) >= round2(total) ? 'paid' : 'partial';
}

export const todayISO = () => new Date().toISOString().slice(0, 10);

export const isOverdue = (i: Pick<Invoice, 'status' | 'due_date'>) =>
    (i.status === 'issued' || i.status === 'partial') && !!i.due_date && i.due_date < todayISO();

export type DisplayStatus = InvoiceStatus | 'overdue';
export const displayStatus = (i: Pick<Invoice, 'status' | 'due_date'>): DisplayStatus => (isOverdue(i) ? 'overdue' : i.status);

export const STATUS_STYLES: Record<DisplayStatus, { label: string; cls: string }> = {
    draft: { label: 'Draft', cls: 'bg-gray-100 text-gray-700' },
    issued: { label: 'Unpaid', cls: 'bg-blue-100 text-blue-800' },
    partial: { label: 'Partly Paid', cls: 'bg-yellow-100 text-yellow-800' },
    paid: { label: 'Paid', cls: 'bg-green-100 text-green-800' },
    overdue: { label: 'Overdue', cls: 'bg-red-100 text-red-800' },
    void: { label: 'Void', cls: 'bg-gray-200 text-gray-500 line-through' },
};

export const invoiceRef = (i: Pick<Invoice, 'invoice_number'>) => `INV-${i.invoice_number}`;
export const receiptRef = (p: Pick<Payment, 'receipt_number'>) => `RCPT-${p.receipt_number}`;
export const invoiceUrl = (i: Pick<Invoice, 'token'>) => `${BUSINESS_CONFIG.WEBSITE_URL}/invoice/${i.token}/`;
export const receiptUrl = (i: Pick<Invoice, 'token'>, p: Pick<Payment, 'id'>) => `${invoiceUrl(i)}?receipt=${p.id}`;

export const billedTo = (i: Pick<Invoice, 'customer_name'>, company?: Pick<Company, 'name'> | null) =>
    company?.name || i.customer_name || 'Customer';

export const addDays = (iso: string, days: number) => {
    const d = new Date(iso + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
};

/** Validates a YYYY-MM month (defaults to this month) and returns its first/next-month bounds. */
export function monthRange(m?: string | null) {
    const month = m && /^\d{4}-(0[1-9]|1[0-2])$/.test(m) ? m : todayISO().slice(0, 7);
    const start = `${month}-01`;
    const next = addDays(start, 32).slice(0, 7) + '-01';
    const prev = addDays(start, -1).slice(0, 7);
    const label = new Date(start + 'T00:00:00Z').toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    return { month, start, next, prev, nextMonth: next.slice(0, 7), label };
}

export const formatDay =(iso?: string | null) => {
    if (!iso) return '';
    const d = new Date(iso.length === 10 ? iso + 'T00:00:00' : iso);
    return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export function invoiceWhatsApp(i: Invoice, company?: Company | null) {
    const t = invoiceTotals(i);
    return [
        `Assalamu Alaikum${i.customer_name ? ' ' + i.customer_name.split(' ')[0] : ''},`,
        '',
        `Please find invoice ${invoiceRef(i)}${company ? ` for ${company.name}` : ''} from ${BUSINESS_CONFIG.NAME}.`,
        `Total: ${formatMoney(t.total, i.currency)}`,
        t.paid > 0 ? `Paid: ${formatMoney(t.paid, i.currency)}` : '',
        `Balance due: ${formatMoney(t.balance, i.currency)}`,
        i.due_date ? `Due date: ${formatDay(i.due_date)}` : '',
        '',
        `View / download: ${invoiceUrl(i)}`,
    ].filter((l, idx, a) => l !== '' || a[idx - 1] !== '').join('\n');
}

export function receiptWhatsApp(i: Invoice, p: Payment) {
    const t = invoiceTotals(i);
    return [
        `Thank you for your payment of ${formatMoney(p.amount, i.currency)} (${p.method}).`,
        `Receipt ${receiptRef(p)} for invoice ${invoiceRef(i)}.`,
        t.balance > 0 ? `Remaining balance: ${formatMoney(t.balance, i.currency)}` : 'Invoice fully paid ✅',
        '',
        receiptUrl(i, p),
    ].join('\n');
}

/** Builds a CSV string (Excel-friendly, with BOM added by the caller). */
export function toCsv(rows: (string | number | null | undefined)[][]) {
    return rows.map((r) => r.map((v) => {
        const s = v == null ? '' : String(v);
        return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    }).join(',')).join('\r\n');
}
