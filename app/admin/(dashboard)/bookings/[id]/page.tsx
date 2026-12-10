import { notFound } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import BookingDetail from '@/components/admin/booking/BookingDetail';
import type { AdminBooking, Driver } from '@/lib/booking-admin';

export const revalidate = 0;

export default async function BookingDetailPage({ params, searchParams }: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ edit?: string }>;
}) {
    const { id } = await params;
    const { edit } = await searchParams;
    const supabase = await createClient();

    const [{ data: booking }, { data: drivers }] = await Promise.all([
        supabase.from('bookings').select('*').eq('id', id).single(),
        supabase.from('drivers').select('*').order('name'),
    ]);
    if (!booking) notFound();

    return (
        <BookingDetail
            key={(booking as AdminBooking).updated_at || booking.id}
            booking={booking as AdminBooking}
            drivers={(drivers || []) as Driver[]}
            startEditing={edit === '1'}
        />
    );
}
