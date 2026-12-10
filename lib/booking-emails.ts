import { BUSINESS_CONFIG } from '@/lib/constants';
import {
    type AdminBooking, type DocKind, bookingRef, bookingTotals, docUrl, escapeHtml as e,
    formatMoney, formatTripDate, routeLines, statusInfo,
} from '@/lib/booking-admin';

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

function tripTable(b: AdminBooking) {
    const row = (k: string, v?: string | null) => (v ? `<tr><td style="padding:4px 12px 4px 0;color:#71717a;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:4px 0">${e(v)}</td></tr>` : '');
    return `<table style="width:100%;margin:14px 0">
      ${row('Route', routeLines(b).join('\n')).replace(/\n/g, '<br>')}
      ${row('Date', formatTripDate(b.date, b.time))}
      ${b.round_trip ? row('Return', formatTripDate(b.return_date, b.return_time) || 'TBC') : ''}
      ${row('Flight', b.flight_number)}
      ${row('Vehicle', b.vehicle)}
      ${row('Passengers', b.passengers)}
      ${b.driver_name ? row('Driver', `${b.driver_name}${b.driver_phone ? ' · ' + b.driver_phone : ''}`) : ''}
      ${b.vehicle_plate ? row('Plate', b.vehicle_plate) : ''}
    </table>`;
}

const STATUS_TEXT: Record<string, string> = {
    pending: 'We have received your booking request and will be in touch shortly.',
    quoted: 'Your quotation is ready.',
    accepted: 'Thank you for accepting our quote. We will confirm your driver shortly.',
    confirmed: 'Your booking is confirmed. We look forward to serving you.',
    in_progress: 'Your trip is now in progress.',
    completed: 'Your trip is complete. Thank you for travelling with us.',
    cancelled: 'Your booking has been cancelled. If this is unexpected, please contact us.',
};

export function statusEmail(b: AdminBooking) {
    const s = statusInfo(b.status);
    return {
        subject: `Booking ${bookingRef(b)} – ${s.label}`,
        html: shell(`Booking ${bookingRef(b)}`, `
            <p>Assalamu Alaikum${b.name ? ' ' + e(b.name) : ''},</p>
            <p style="font-size:16px"><strong>Status: ${e(s.label)}</strong></p>
            <p>${e(STATUS_TEXT[s.value] || '')}</p>
            ${tripTable(b)}
            ${b.status === 'completed' ? button(docUrl(b, 'receipt'), 'View Receipt') : button(docUrl(b, b.status === 'confirmed' ? 'invoice' : 'quotation'), 'View Booking')}`),
    };
}

const DOC_TITLE: Record<DocKind, string> = { quotation: 'Quotation', invoice: 'Invoice', receipt: 'Receipt' };

export function documentEmail(b: AdminBooking, doc: DocKind) {
    const t = bookingTotals(b);
    const cur = b.currency || 'SAR';
    const opts = (b.vehicle_options || []).filter((o) => o.vehicle && o.price);
    const priceRows = [
        b.add_vat ? `<tr><td>Fare</td><td style="text-align:right">${e(formatMoney(t.base, cur))}</td></tr><tr><td>VAT 15%</td><td style="text-align:right">${e(formatMoney(t.vat, cur))}</td></tr>` : '',
        `<tr><td style="font-weight:bold;font-size:16px;padding-top:6px">Total</td><td style="text-align:right;font-weight:bold;font-size:16px;padding-top:6px">${e(formatMoney(t.total, cur))}</td></tr>`,
        doc !== 'quotation' && t.deposit ? `<tr><td>Paid</td><td style="text-align:right">− ${e(formatMoney(t.deposit, cur))}</td></tr>` : '',
        doc === 'invoice' ? `<tr><td><strong>Balance due</strong></td><td style="text-align:right"><strong>${e(formatMoney(t.balance, cur))}</strong></td></tr>` : '',
    ].join('');

    const intro: Record<DocKind, string> = {
        quotation: 'Thank you for your enquiry. Here is your private transfer quotation.',
        invoice: 'Please find the invoice for your booking below.',
        receipt: 'Thank you for your payment. Here is your receipt.',
    };

    return {
        subject: `${DOC_TITLE[doc]} ${bookingRef(b)} – ${formatMoney(t.total, cur)}`,
        html: shell(`${DOC_TITLE[doc]} ${bookingRef(b)}`, `
            <p>Assalamu Alaikum${b.name ? ' ' + e(b.name) : ''},</p>
            <p>${intro[doc]}</p>
            ${tripTable(b)}
            <table style="width:100%;border-top:1px solid #eee;padding-top:8px">${priceRows}</table>
            ${doc === 'quotation' && opts.length ? `<p style="margin-top:16px"><strong>Other vehicle options:</strong><br>${opts.map((o) => `${e(o.vehicle)}: ${e(formatMoney(o.price, cur))}`).join('<br>')}</p>` : ''}
            ${button(docUrl(b, doc), doc === 'quotation' ? 'View & Accept Quote' : `View ${DOC_TITLE[doc]}`)}`),
    };
}
