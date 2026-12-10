import { createClient } from '@/utils/supabase/server';
import DriversManager from '@/components/admin/DriversManager';
import type { Driver } from '@/lib/booking-admin';

export const revalidate = 0;

export default async function DriversPage() {
    const supabase = await createClient();
    const { data, error } = await supabase.from('drivers').select('*').order('name');

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl md:text-3xl font-bold font-serif text-gray-900">Drivers</h1>
                <p className="text-gray-500">Save your drivers once, then assign them to bookings in one click.</p>
            </div>
            {error ? (
                <div className="rounded-xl border border-orange-200 bg-orange-50 p-5 text-sm text-orange-900">
                    The drivers table is not set up yet. Run <code className="bg-white px-1 rounded">supabase/booking_admin.sql</code> in Supabase → SQL Editor.
                    <div className="text-xs mt-1 text-orange-700">{error.message}</div>
                </div>
            ) : (
                <DriversManager drivers={(data || []) as Driver[]} />
            )}
        </div>
    );
}
