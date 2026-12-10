'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { driverUpdate } from '@/actions/trip';

interface Props {
    token: string;
    arrived: string | null;
    started: string | null;
    completed: string | null;
    cost: number | null;
    cancelled: boolean;
}

export default function DriverTripActions({ token, arrived, started, completed, cost, cancelled }: Props) {
    const router = useRouter();
    const [busy, setBusy] = useState<string | null>(null);
    const [error, setError] = useState('');
    const [amount, setAmount] = useState(cost != null ? String(cost) : '');

    const run = async (action: 'arrived' | 'started' | 'completed' | 'cost') => {
        if (action === 'completed' && !confirm('Mark this trip as completed?')) return;
        setBusy(action);
        setError('');
        const res = await driverUpdate(token, action, action === 'cost' ? Number(amount) : undefined);
        setBusy(null);
        if (!res.success) return setError(res.error);
        router.refresh();
    };

    const steps = [
        { key: 'arrived' as const, label: 'I have arrived at pickup', done: arrived },
        { key: 'started' as const, label: 'Start trip (passenger on board)', done: started },
        { key: 'completed' as const, label: 'Complete trip', done: completed },
    ];

    if (cancelled) return null;

    return (
        <section className="bg-white rounded-xl p-4 space-y-3">
            {steps.map((s, i) => {
                const enabled = !s.done && (i === 0 || steps[i - 1].done);
                return s.done ? (
                    <div key={s.key} className="flex items-center gap-2 h-12 px-4 rounded-lg bg-green-50 text-green-800 font-medium">
                        <CheckCircle2 className="w-5 h-5" /> {s.label.replace('I have arrived', 'Arrived').replace('Start trip (passenger on board)', 'Trip started').replace('Complete trip', 'Completed')} · {s.done}
                    </div>
                ) : (
                    <button key={s.key} onClick={() => run(s.key)} disabled={!enabled || !!busy}
                        className="w-full h-12 rounded-lg bg-luxury-black text-white font-semibold disabled:bg-zinc-200 disabled:text-zinc-400 inline-flex items-center justify-center gap-2">
                        {busy === s.key && <Loader2 className="w-5 h-5 animate-spin" />} {s.label}
                    </button>
                );
            })}

            <div className="pt-3 border-t border-zinc-100">
                <label htmlFor="trip-cost" className="text-sm font-medium">Trip cost (fuel, tolls, your fare)</label>
                <div className="flex gap-2 mt-1">
                    <input id="trip-cost" type="number" inputMode="decimal" min={0} value={amount} onChange={(e) => setAmount(e.target.value)}
                        className="flex-1 h-11 rounded-lg border border-zinc-300 px-3" placeholder="0" />
                    <button onClick={() => run('cost')} disabled={!amount || !!busy} className="h-11 px-4 rounded-lg border border-zinc-300 font-semibold disabled:opacity-50">
                        {busy === 'cost' ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save'}
                    </button>
                </div>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
        </section>
    );
}
