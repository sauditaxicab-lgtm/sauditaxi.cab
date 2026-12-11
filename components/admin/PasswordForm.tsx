'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Loader2, KeyRound } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';

const inputCls = 'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-luxury-gold';

export default function PasswordForm() {
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [busy, setBusy] = useState(false);

    const save = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password.length < 8) return toast.error('Use at least 8 characters.');
        if (password !== confirm) return toast.error('The two passwords do not match.');
        setBusy(true);
        const { error } = await createClient().auth.updateUser({ password });
        setBusy(false);
        if (error) return toast.error(error.message);
        setPassword('');
        setConfirm('');
        toast.success('Password changed');
    };

    return (
        <form onSubmit={save} className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
            <h2 className="font-bold text-gray-900 flex items-center gap-2"><KeyRound className="w-4 h-4 text-luxury-gold" /> Change password</h2>
            <div className="grid sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                    <span className="text-xs font-semibold text-gray-600">New password</span>
                    <input type="password" autoComplete="new-password" className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
                </label>
                <label className="space-y-1">
                    <span className="text-xs font-semibold text-gray-600">Repeat new password</span>
                    <input type="password" autoComplete="new-password" className={inputCls} value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={8} />
                </label>
            </div>
            <button disabled={busy} className="h-9 px-4 rounded-md bg-luxury-gold font-bold text-sm inline-flex items-center gap-1.5">
                {busy && <Loader2 className="w-4 h-4 animate-spin" />} Save new password
            </button>
        </form>
    );
}
