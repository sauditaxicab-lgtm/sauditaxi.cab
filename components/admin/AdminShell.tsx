'use client';

import { useState } from 'react';
import Sidebar from '@/components/admin/Sidebar';
import TopNav from '@/components/admin/TopNav';
import NotificationListener from '@/components/admin/NotificationListener';

export default function AdminShell({ email, children }: { email: string; children: React.ReactNode }) {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <div className="min-h-screen bg-gray-100 flex text-gray-900">
            <NotificationListener />
            <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
            <div className="flex-1 flex flex-col min-w-0">
                <TopNav email={email} onMenuClick={() => setMenuOpen(true)} />
                <main className="flex-1 p-4 md:p-8">
                    <div className="max-w-7xl mx-auto">{children}</div>
                </main>
            </div>
        </div>
    );
}
