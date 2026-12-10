import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { reportData } from '@/lib/invoice-data';
import { invoiceTotals, invoiceRef, receiptRef, toCsv, displayStatus, STATUS_STYLES } from '@/lib/invoices';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return new NextResponse('Unauthorized', { status: 401 });

    const type = req.nextUrl.searchParams.get('type') === 'payments' ? 'payments' : 'invoices';
    const d = await reportData(req.nextUrl.searchParams.get('m'));
    if (d.error) return new NextResponse(d.error.message, { status: 500 });

    const client = (companyId: string | null | undefined, name: string | null | undefined) =>
        (companyId && d.companies.get(companyId)) || name || '';

    const rows = type === 'invoices'
        ? [
            ['Invoice', 'Issue date', 'Due date', 'Billed to', 'Contact', 'Currency', 'Subtotal', 'Discount', 'VAT', 'Total', 'Paid', 'Balance', 'Status'],
            ...d.invoices.map((i) => {
                const t = invoiceTotals(i);
                return [invoiceRef(i), i.issue_date, i.due_date, client(i.company_id, i.customer_name), i.company_id ? i.customer_name : i.customer_phone,
                    i.currency, t.subtotal, t.discount, t.vat, t.total, t.paid, t.balance, STATUS_STYLES[displayStatus(i)].label];
            }),
        ]
        : [
            ['Receipt', 'Date', 'Invoice', 'Billed to', 'Method', 'Reference', 'Currency', 'Amount'],
            ...d.payments.map((p) => [receiptRef(p), p.paid_at, p.invoice ? invoiceRef(p.invoice) : '', client(p.invoice?.company_id, p.invoice?.customer_name),
                p.method, p.reference, p.invoice?.currency || 'SAR', Number(p.amount)]),
        ];

    // BOM so Excel reads the file as UTF-8 (Arabic names etc.).
    return new NextResponse('﻿' + toCsv(rows), {
        headers: {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="${type}-${d.range.month}.csv"`,
            'Cache-Control': 'no-store',
        },
    });
}
