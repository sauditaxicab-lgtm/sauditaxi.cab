'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { acceptQuote } from '@/actions/trip';
import type { VehicleOption } from '@/lib/booking-admin';

export default function AcceptQuote({ token, options, mainVehicle }: { token: string; options: VehicleOption[]; mainVehicle: string | null }) {
    const router = useRouter();
    // -1 = the main quoted vehicle, otherwise index into options
    const [choice, setChoice] = useState(-1);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const accept = async () => {
        setBusy(true);
        setError('');
        const res = await acceptQuote(token, choice >= 0 ? choice : null);
        setBusy(false);
        if (!res.success) return setError(res.error);
        router.refresh();
    };

    return (
        <div className="flex-1 space-y-2">
            {options.length > 0 && (
                <select value={choice} onChange={(e) => setChoice(Number(e.target.value))} aria-label="Choose vehicle"
                    className="w-full h-11 rounded-lg border border-zinc-300 px-3 text-sm">
                    <option value={-1}>{mainVehicle || 'Quoted vehicle'}</option>
                    {options.map((o, i) => <option key={i} value={i}>{o.vehicle}</option>)}
                </select>
            )}
            <button onClick={accept} disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-luxury-gold text-black font-bold hover:bg-luxury-gold/90 disabled:opacity-60">
                {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />} Accept Quote
            </button>
            {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
    );
}
