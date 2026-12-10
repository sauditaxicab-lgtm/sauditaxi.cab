import { BUSINESS_CONFIG } from '@/lib/constants';
import { escapeHtml as e } from '@/lib/booking-admin';
import {
    type Invoice, type Company, type Payment,
    invoiceTotals, invoiceRef, receiptRef, invoiceUrl, receiptUrl, formatMoney, formatDay, billedTo,
} from '@/lib/invoices';

const shell = (title: string, body: string) => `
<div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;color:#18181b">
  <div style="background:#0a0a0a;padding:22px;text-align:center">
    <div style="color:#c6a355;font-size:22px;font-weight:bold;letter-spacing:1px">${e(BUSINESS_CONFIG.NAME)}</div>
    <div style="color:#fff;font-size:13px;margin-top:4px">${e(title)}</div>
  </div>
  <div style="padding:24px;border:1px solid #eee;border-top:0;font-size:14px;line-height:1.5">${body}
    <p style="font-size:13px;color:#71717a;margin-top:24px">Questions? WhatsApp or call us on ${e(BUSINESS_CONFIG.PHONE_DISPLAY)}.</p>
  </div>
</div>`;

const button = (href: string, label: string) =>
    `<div style="text-align:center;margin:26px 0"><a href="${e(href)}" style="background:#c6a355;color:#000;padding:13px 26px;border-radius:6px;text-decoration:none;font-weight:bold">${e(label)}</a></div>`;

const money = (n: number, cur: string) => e(formatMoney(n, cur));

export function invoiceEmail(inv: Invoice, company: Company | null) {
    const t = invoiceTotals(inv);
    const cur = inv.currency;
    const lines = inv.items.map((i) => `<tr><td style="padding:7px 0;border-bottom:1px solid #eee">${e(i.description)}${i.quantity !== 1 ? ` × ${i.quantity}` : ''}</td><td style="padding:7px 0;border-bottom:1px solid #eee;text-align:right;white-space:nowrap">${money(i.quantity * i.unit_price, cur)}</td></tr>`).join('');
    const row = (k: string, v: number, bold = false) => `<tr><td style="padding:3px 0;${bold ? 'font-weight:bold;font-size:16px' : 'color:#71717a'}">${k}</td><td style="text-align:right;${bold ? 'font-weight:bold;font-size:16px' : ''}">${money(v, cur)}</td></tr>`;
    return {
        subject: `Invoice ${invoiceRef(inv)} from ${BUSINESS_CONFIG.NAME} – ${formatMoney(t.balance, cur)} due`,
        html: shell(`Invoice ${invoiceRef(inv)}`, `
            <p>Dear ${e(billedTo(inv, company))},</p>
            <p>Please find your invoice below.${inv.due_date ? ` Payment is due by <strong>${e(formatDay(inv.due_date))}</strong>.` : ''}</p>
            <table style="width:100%;border-collapse:collapse;margin-top:12px">${lines}</table>
            <table style="width:100%;margin-top:8px">
              ${t.discount || t.vat ? row('Subtotal', t.subtotal) : ''}${t.discount ? row('Discount', -t.discount) : ''}${t.vat ? row(`VAT (${inv.vat_percent}%)`, t.vat) : ''}
              ${row('Total', t.total, true)}${t.paid ? row('Paid', -t.paid) : ''}${row('Balance due', t.balance, true)}
            </table>
            ${button(invoiceUrl(inv), 'View / Download Invoice')}`),
    };
}

export function receiptEmail(inv: Invoice, company: Company | null, p: Payment) {
    const t = invoiceTotals(inv);
    return {
        subject: `Receipt ${receiptRef(p)} – ${formatMoney(p.amount, inv.currency)} received`,
        html: shell(`Receipt ${receiptRef(p)}`, `
            <p>Dear ${e(billedTo(inv, company))},</p>
            <p>Thank you. We have received your payment.</p>
            <table style="width:100%;margin:14px 0">
              <tr><td style="color:#71717a;padding:3px 0">Amount</td><td style="text-align:right;font-weight:bold;font-size:16px">${money(p.amount, inv.currency)}</td></tr>
              <tr><td style="color:#71717a;padding:3px 0">Method</td><td style="text-align:right">${e(p.method)}${p.reference ? ` (${e(p.reference)})` : ''}</td></tr>
              <tr><td style="color:#71717a;padding:3px 0">Date</td><td style="text-align:right">${e(formatDay(p.paid_at))}</td></tr>
              <tr><td style="color:#71717a;padding:3px 0">For invoice</td><td style="text-align:right">${e(invoiceRef(inv))}</td></tr>
              <tr><td style="color:#71717a;padding:3px 0">Balance remaining</td><td style="text-align:right">${money(t.balance, inv.currency)}</td></tr>
            </table>
            ${button(receiptUrl(inv, p), 'View / Download Receipt')}`),
    };
}
