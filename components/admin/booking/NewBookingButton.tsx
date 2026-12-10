'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus, Loader2 } from 'lucide-react';
import { createManualBooking } from '@/actions/admin-bookings';

/** For customers who book by phone or WhatsApp. */
export default function NewBookingButton() {
    const router = useRouter();
    const [busy, setBusy] = useState(false);

    const create = async () => {
        setBusy(true);
        const res = await createManualBooking();
        setBusy(false);
        if (!res.success) return toast.error(res.error);
        router.push(`/admin/bookings/${res.id}?edit=1`);
    };

    return (
        <button onClick={create} disabled={busy} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-luxury-gold text-black text-sm font-bold hover:bg-luxury-gold/90 disabled:opacity-60">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} New Booking
        </button>
    );
}
