'use client';

import { useEffect } from 'react';
import { Printer } from 'lucide-react';

export default function PrintButton({ auto = false, label = 'Print / Save PDF' }: { auto?: boolean; label?: string }) {
    useEffect(() => {
        if (!auto) return;
        const t = setTimeout(() => window.print(), 400);
        return () => clearTimeout(t);
    }, [auto]);

    return (
        <button onClick={() => window.print()} className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-zinc-300 bg-white text-zinc-800 font-semibold hover:bg-zinc-50 print:hidden">
            <Printer className="w-4 h-4" /> {label}
        </button>
    );
}
