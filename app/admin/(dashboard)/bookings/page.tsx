import { createClient } from '@/utils/supabase/server';
import BookingsTable from '@/components/admin/BookingsTable';
import NewBookingButton from '@/components/admin/booking/NewBookingButton';
import type { AdminBooking } from '@/lib/booking-admin';

export const revalidate = 0;

export default async function BookingsPage() {
    const supabase = await createClient();

    const { data: bookings, error } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });

    const needsSetup = !error && (bookings || []).length > 0 && !('token' in (bookings![0] as object));

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold font-serif text-gray-900">Bookings</h1>
                    <p className="text-gray-500">Click a booking to quote, confirm, assign a driver and send documents.</p>
                </div>
                <NewBookingButton />
            </div>

            {needsSetup && (
                <div className="rounded-lg border border-orange-200 bg-orange-50 p-4 text-sm text-orange-900">
                    Database update needed: run <code className="bg-white px-1 rounded">supabase/booking_admin.sql</code> in Supabase → SQL Editor to enable pricing, drivers, documents and the activity log.
                </div>
            )}

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">Could not load bookings: {error.message}</div>
            )}

            <BookingsTable bookings={(bookings || []) as AdminBooking[]} />
        </div>
    );
}
