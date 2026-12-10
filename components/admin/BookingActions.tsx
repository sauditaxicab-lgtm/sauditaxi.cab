"use client";

import { Trash2, Check, X, RotateCcw, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface BookingActionsProps {
    id: string;
    currentStatus: string;
}

export default function BookingActions({ id, currentStatus }: BookingActionsProps) {
    const [busy, setBusy] = useState<string | null>(null);
    const router = useRouter();

    const run = async (key: string, action: () => PromiseLike<{ error: { message: string } | null }>, success: string) => {
        setBusy(key);
        const { error } = await action();
        setBusy(null);
        if (error) {
            toast.error(`${success.split(' ')[0]} failed: ${error.message}`);
            return;
        }
        toast.success(success);
        router.refresh();
    };

    const setStatus = (status: string) =>
        run(status, () => createClient().from('bookings').update({ status }).eq('id', id), `Booking marked as ${status}`);

    const handleDelete = () => {
        if (!confirm('Delete this booking permanently?')) return;
        run('delete', () => createClient().from('bookings').delete().eq('id', id), 'Booking deleted');
    };

    const status = currentStatus || 'pending';
    const icon = (key: string, Icon: typeof Check) =>
        busy === key ? <Loader2 className="w-4 h-4 animate-spin" /> : <Icon className="w-4 h-4" />;

    return (
        <div className="flex items-center justify-end gap-2">
            {status !== 'confirmed' && (
                <Button size="sm" variant="outline" onClick={() => setStatus('confirmed')} disabled={!!busy}
                    className="text-green-700 border-green-200 hover:bg-green-50" title="Confirm booking">
                    {icon('confirmed', Check)}<span className="ml-1 hidden lg:inline">Confirm</span>
                </Button>
            )}
            {status !== 'cancelled' && (
                <Button size="sm" variant="outline" onClick={() => setStatus('cancelled')} disabled={!!busy}
                    className="text-orange-600 border-orange-200 hover:bg-orange-50" title="Cancel booking">
                    {icon('cancelled', X)}<span className="ml-1 hidden lg:inline">Cancel</span>
                </Button>
            )}
            {status !== 'pending' && (
                <Button size="sm" variant="outline" onClick={() => setStatus('pending')} disabled={!!busy}
                    className="text-gray-600 border-gray-200 hover:bg-gray-50" title="Move back to pending">
                    {icon('pending', RotateCcw)}
                </Button>
            )}
            <Button size="sm" variant="outline" onClick={handleDelete} disabled={!!busy}
                className="text-red-600 border-red-200 hover:bg-red-50" title="Delete booking">
                {icon('delete', Trash2)}
            </Button>
        </div>
    );
}
