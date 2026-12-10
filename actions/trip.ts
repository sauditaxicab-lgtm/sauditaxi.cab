'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';
import { sendEmail } from '@/lib/email';
import { type AdminBooking, bookingRef, bookingTotals, formatMoney, escapeHtml } from '@/lib/booking-admin';

type Result = { success: true } | { success: false; error: string };

// These run for customers and drivers who are not logged in. They can only
// reach a booking through its secret token, via the Postgres functions in
// supabase/booking_admin.sql.

export async function acceptQuote(token: string, option: number | null): Promise<Result> {
    const supabase = await createClient();
    const { data: ok, error } = await supabase.rpc('accept_booking_quote', { p_token: token, p_option: option });
    if (error) return { success: false, error: 'Something went wrong. Please contact us on WhatsApp.' };
    if (!ok) return { success: false, error: 'This quote can no longer be accepted. Please contact us.' };

    const { data } = await supabase.rpc('get_booking_doc', { p_token: token });
    const b = data as AdminBooking | null;
    if (b) {
        await sendEmail({
            to: 'sauditaxicab@gmail.com',
            subject: `✅ Quote accepted ${bookingRef(b)} – ${formatMoney(bookingTotals(b).total, b.currency || 'SAR')}`,
            html: `<p><strong>${escapeHtml(b.name || 'Customer')}</strong> (${escapeHtml(b.phone || '')}) accepted quote ${escapeHtml(bookingRef(b))}.</p>
                   <p>${escapeHtml(b.pickup_location || '')} → ${escapeHtml(b.destination || '')}<br>${escapeHtml(b.date || '')} ${escapeHtml(b.time || '')}<br>${escapeHtml(b.vehicle || '')}</p>
                   <p>Open the admin panel to confirm and assign a driver.</p>`,
        });
    }
    revalidatePath(`/trip/${token}`);
    return { success: true };
}

export async function driverUpdate(driverToken: string, action: 'arrived' | 'started' | 'completed' | 'cost', cost?: number): Promise<Result> {
    if (action === 'cost' && !(Number(cost) >= 0)) return { success: false, error: 'Enter a valid amount.' };
    const supabase = await createClient();
    const { data: ok, error } = await supabase.rpc('driver_update_trip', { p_driver_token: driverToken, p_action: action, p_cost: action === 'cost' ? Number(cost) : null });
    if (error || !ok) return { success: false, error: 'Could not update the trip. Please call the office.' };
    revalidatePath(`/driver/${driverToken}`);
    return { success: true };
}
