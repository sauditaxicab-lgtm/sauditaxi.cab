import { createClient } from '@/utils/supabase/server';
import BookingsTable, { type Booking } from '@/components/admin/BookingsTable';

export const revalidate = 0;

export default async function BookingsPage() {
    const supabase = await createClient();

    const { data: bookings, error } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl md:text-3xl font-bold font-serif text-gray-900">Bookings</h1>
                <p className="text-gray-500">View, confirm and manage taxi reservations.</p>
            </div>

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    Could not load bookings: {error.message}
                </div>
            )}

            <BookingsTable bookings={(bookings || []) as Booking[]} />
        </div>
    );
}
