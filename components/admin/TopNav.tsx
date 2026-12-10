'use client';

import { Menu } from 'lucide-react';

interface TopNavProps {
    email: string;
    onMenuClick: () => void;
}

export default function TopNav({ email, onMenuClick }: TopNavProps) {
    const initial = (email || 'A').charAt(0).toUpperCase();

    return (
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 md:px-8">
            <div className="flex items-center gap-3">
                <button
                    onClick={onMenuClick}
                    className="md:hidden p-2 -ml-2 text-gray-600 hover:text-gray-900 rounded-md hover:bg-gray-100"
                    aria-label="Open menu"
                >
                    <Menu className="h-6 w-6" />
                </button>
                <span className="md:hidden font-serif font-bold text-luxury-black">Admin Panel</span>
            </div>

            <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                    <div className="text-sm font-medium text-gray-900">Administrator</div>
                    <div className="text-xs text-gray-500">{email}</div>
                </div>
                <div className="h-9 w-9 rounded-full bg-luxury-black flex items-center justify-center text-luxury-gold font-bold border-2 border-luxury-gold/20">
                    {initial}
                </div>
            </div>
        </header>
    );
}
