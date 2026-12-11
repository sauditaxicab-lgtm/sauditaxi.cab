'use client';

import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';

export default function SignOutButton() {
    const router = useRouter();
    return (
        <button
            onClick={async () => {
                await createClient().auth.signOut();
                router.push('/admin/login');
                router.refresh();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-luxury-black text-white text-sm font-semibold"
        >
            <LogOut className="w-4 h-4" /> Sign out
        </button>
    );
}
