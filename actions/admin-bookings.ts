'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';
import { sendEmail } from '@/lib/email';
import {
    type AdminBooking, type BookingPatch, type DocKind, type ActivityEntry,
    EDITABLE_FIELDS, statusInfo, formatMoney, bookingTotals,
} from '@/lib/booking-admin';
import { documentEmail, statusEmail } from '@/lib/booking-emails';

type Result<T = object> = ({ success: true } & T) | { success: false; error: string };

const errMsg = (err: unknown) =>
    err && typeof err === 'object' && 'message' in err ? String((err as { message: unknown }).message) : String(err);

async function admin() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return user ? supabase : null;
}

type Supa = NonNullable<Awaited<ReturnType<typeof admin>>>;

async function load(supabase: Supa, id: string) {
    const { data, error } = await supabase.from('bookings').select('*').eq('id', id).single();
    if (error || !data) throw new Error(error?.message || 'Booking not found');
    return data as AdminBooking;
}

async function addActivity(supabase: Supa, b: AdminBooking, texts: string[], extra: Record<string, unknown> = {}) {
    const entries: ActivityEntry[] = texts.map((text) => ({ at: new Date().toISOString(), text }));
    const { error } = await supabase.from('bookings')
        .update({ ...extra, activity: [...(b.activity || []), ...entries], updated_at: new Date().toISOString() })
        .eq('id', b.id);
    if (error) throw error;
}


/**
 * Inserts a booking without knowing every column's constraints: blank text
 * columns may be NOT NULL (needs '') or typed as date (needs null).
 */
async function insertBooking(supabase: Supa, row: Record<string, unknown>) {
    const withNulls = { ...row, date: row.date || null };
    let res = await supabase.from('bookings').insert([withNulls]).select('id').single();
    if (res.error?.code === '23502') {
        const filled = Object.fromEntries(Object.entries(withNulls).map(([k, v]) => [k, v ?? '']));
        res = await supabase.from('bookings').insert([filled]).select('id').single();
    }
    return res;
}

const touch = (id: string) => {
    revalidatePath('/admin/bookings');
    revalidatePath(`/admin/bookings/${id}`);
    revalidatePath('/admin');
};

function sanitize(patch: BookingPatch) {
    const out: Record<string, unknown> = {};
    for (const key of EDITABLE_FIELDS) {
        if (!(key in patch)) continue;
        let v = patch[key] as unknown;
        if (typeof v === 'string') v = v.trim() === '' ? null : v.trim();
        if (['quote_total', 'deposit_paid', 'trip_cost'].includes(key)) v = v == null ? null : Number(v);
        out[key] = v;
    }
    if (Array.isArray(out.legs)) out.legs = (out.legs as { pickup?: string; destination?: string }[]).filter((l) => l.pickup || l.destination);
    if (Array.isArray(out.stops)) out.stops = (out.stops as string[]).map((s) => s.trim()).filter(Boolean);
    if (Array.isArray(out.vehicle_options)) out.vehicle_options = (out.vehicle_options as { vehicle?: string; price?: number }[])
        .filter((o) => o.vehicle).map((o) => ({ vehicle: o.vehicle, price: Number(o.price) || 0 }));
    return out;
}

/** Creates an empty booking for a phone/WhatsApp customer and returns its id. */
export async function createManualBooking(): Promise<Result<{ id: string }>> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    const { data, error } = await insertBooking(supabase, {
        pickup_location: '', destination: '', date: null, passengers: '1', luggage: '', vehicle: '', phone: '',
        status: 'pending', activity: [{ at: new Date().toISOString(), text: '📝 Booking created by admin' }],
    });
    if (error) return { success: false, error: error.message };
    touch(data.id);
    return { success: true, id: String(data.id) };
}

export async function updateBooking(id: string, patch: BookingPatch): Promise<Result> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    try {
        const before = await load(supabase, id);
        const row = sanitize(patch);
        const { error } = await supabase.from('bookings').update({ ...row, updated_at: new Date().toISOString() }).eq('id', id);
        if (error) throw error;

        const notes: string[] = [];
        if ('status' in row && row.status !== before.status) notes.push(`🔄 Status changed to ${statusInfo(row.status as string).label}`);
        if ('driver_name' in row && row.driver_name && row.driver_name !== before.driver_name) notes.push(`👤 Driver assigned: ${row.driver_name}`);
        if ('quote_total' in row && row.quote_total !== before.quote_total && row.quote_total != null)
            notes.push(`💰 Price set to ${formatMoney(row.quote_total, (row.currency as string) || before.currency || 'SAR')}`);
        if ('payment_status' in row && row.payment_status !== before.payment_status) notes.push(`💳 Payment status: ${row.payment_status}`);
        if (notes.length) await addActivity(supabase, { ...before, ...row } as AdminBooking, notes);

        touch(id);
        return { success: true };
    } catch (err) {
        return { success: false, error: errMsg(err) };
    }
}

export async function setBookingStatus(id: string, status: string, notify: boolean): Promise<Result<{ emailed: boolean }>> {
    const res = await updateBooking(id, { status });
    if (!res.success) return res;
    if (!notify) return { success: true, emailed: false };
    const sent = await sendStatusEmail(id);
    return sent.success ? { success: true, emailed: true } : { success: false, error: `Status saved, but email failed: ${sent.error}` };
}

function recipients(b: AdminBooking, cc?: string | null) {
    const ccList = (cc ?? b.cc_emails ?? '').split(',').map((s) => s.trim()).filter((s) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s));
    return { to: b.email || '', cc: ccList };
}

async function deliver(supabase: Supa, b: AdminBooking, subject: string, html: string, label: string, cc?: string | null): Promise<Result> {
    const { to, cc: ccList } = recipients(b, cc);
    if (!to) return { success: false, error: 'Add the customer email first.' };
    const result = await sendEmail({ to: [to, ...ccList], subject, html, replyTo: 'info@sauditaxi.cab' });
    const ok = result.success;
    await addActivity(supabase, b, [`${ok ? '✅' : '❌'} ${label} ${ok ? 'sent' : 'FAILED'} to ${[to, ...ccList].join(', ')}${ok ? '' : ` (${errMsg(result.error)})`}`]);
    touch(b.id);
    return ok ? { success: true } : { success: false, error: errMsg(result.error) };
}

export async function sendStatusEmail(id: string): Promise<Result> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    try {
        const b = await load(supabase, id);
        const { subject, html } = statusEmail(b);
        return deliver(supabase, b, subject, html, `Status email (${statusInfo(b.status).label})`);
    } catch (err) {
        return { success: false, error: errMsg(err) };
    }
}

export async function sendDocumentEmail(id: string, doc: DocKind, cc?: string): Promise<Result> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    try {
        let b = await load(supabase, id);
        const t = bookingTotals(b);
        if (!t.hasPrice) return { success: false, error: 'Set the total price first.' };
        if (cc !== undefined && cc !== (b.cc_emails || '')) {
            await supabase.from('bookings').update({ cc_emails: cc || null }).eq('id', id);
            b = { ...b, cc_emails: cc || null };
        }
        if (doc === 'quotation' && (b.status || 'pending') === 'pending') {
            await supabase.from('bookings').update({ status: 'quoted' }).eq('id', id);
            b = { ...b, status: 'quoted' };
        }
        const { subject, html } = documentEmail(b, doc);
        const label = { quotation: 'Quote', invoice: 'Invoice', receipt: 'Receipt' }[doc];
        return deliver(supabase, b, subject, html, `${label} (${formatMoney(t.total, b.currency || 'SAR')})`, cc);
    } catch (err) {
        return { success: false, error: errMsg(err) };
    }
}

/** Records something done outside the app (e.g. a WhatsApp message) in the activity log. */
export async function logBookingActivity(id: string, text: string): Promise<Result> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    try {
        const b = await load(supabase, id);
        const extra = text.startsWith('💬 Price Info') && (b.status || 'pending') === 'pending' ? { status: 'quoted' } : {};
        await addActivity(supabase, b, [text], extra);
        touch(id);
        return { success: true };
    } catch (err) {
        return { success: false, error: errMsg(err) };
    }
}

/** "Book Again" copies the trip for a new date; "Return Trip" swaps pickup and destination. */
export async function duplicateBooking(id: string, mode: 'again' | 'return'): Promise<Result<{ id: string }>> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    try {
        const b = await load(supabase, id);
        const keep = ['booking_type', 'name', 'phone', 'email', 'cc_emails', 'trip_type', 'vehicle', 'vehicle_options', 'quote_total',
            'currency', 'add_vat', 'passengers', 'luggage', 'nationality', 'payment_method', 'tags', 'notes', 'service_type'] as const;
        const row: Record<string, unknown> = Object.fromEntries(keep.map((k) => [k, b[k]]));
        Object.assign(row, mode === 'return'
            ? { pickup_location: b.destination, destination: b.pickup_location, date: b.return_date || null, time: b.return_time, stops: [...(b.stops || [])].reverse() }
            : { pickup_location: b.pickup_location, destination: b.destination, date: null, time: b.time, legs: b.legs, stops: b.stops });
        Object.assign(row, {
            status: 'pending', payment_status: 'unpaid', deposit_paid: 0,
            activity: [{ at: new Date().toISOString(), text: `📋 Created from ${mode === 'return' ? 'return trip of' : 'booking'} ${id}` }],
        });
        const { data, error } = await insertBooking(supabase, row);
        if (error) throw error;
        await addActivity(supabase, b, [mode === 'return' ? '🔁 Return trip booking created' : '📋 Booked again']);
        touch(id);
        return { success: true, id: String(data.id) };
    } catch (err) {
        return { success: false, error: errMsg(err) };
    }
}

export async function deleteBooking(id: string): Promise<Result> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    const { error } = await supabase.from('bookings').delete().eq('id', id);
    if (error) return { success: false, error: error.message };
    touch(id);
    return { success: true };
}

// ---------------------------------------------------------------- drivers

export async function saveDriver(input: { id?: string; name: string; phone?: string; vehicle?: string; plate?: string; active?: boolean }): Promise<Result> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    if (!input.name?.trim()) return { success: false, error: 'Driver name is required.' };
    const row = {
        name: input.name.trim(), phone: input.phone?.trim() || null, vehicle: input.vehicle?.trim() || null,
        plate: input.plate?.trim() || null, active: input.active ?? true,
    };
    const { error } = input.id
        ? await supabase.from('drivers').update(row).eq('id', input.id)
        : await supabase.from('drivers').insert([row]);
    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/drivers');
    return { success: true };
}

export async function deleteDriver(id: string): Promise<Result> {
    const supabase = await admin();
    if (!supabase) return { success: false, error: 'Unauthorized' };
    const { error } = await supabase.from('drivers').delete().eq('id', id);
    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/drivers');
    return { success: true };
}
