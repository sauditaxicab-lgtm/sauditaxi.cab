'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Car, MessageSquare, FileText, LogOut, ExternalLink, X, Truck, Receipt, Building2, BarChart3, Settings } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';

const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Bookings', href: '/admin/bookings', icon: Car },
    { name: 'Invoices', href: '/admin/invoices', icon: Receipt },
    { name: 'Companies', href: '/admin/companies', icon: Building2 },
    { name: 'Reports', href: '/admin/reports', icon: BarChart3 },
    { name: 'Drivers', href: '/admin/drivers', icon: Truck },
    { name: 'Messages', href: '/admin/messages', icon: MessageSquare },
    { name: 'Blog', href: '/admin/blog', icon: FileText },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
];

interface SidebarProps {
    open: boolean;
    onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
    const pathname = (usePathname() || '').replace(/\/+$/, '') || '/admin';
    const router = useRouter();

    const handleSignOut = async () => {
        await createClient().auth.signOut();
        router.push('/admin/login');
        router.refresh();
    };

    const isActive = (href: string) =>
        href === '/admin' ? pathname === '/admin' : pathname === href || pathname.startsWith(href + '/');

    return (
        <>
            {/* Mobile backdrop */}
            <div
                className={`fixed inset-0 z-40 bg-black/50 md:hidden transition-opacity ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
                aria-hidden="true"
            />

            <aside
                className={`fixed md:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 flex flex-col bg-luxury-black text-white border-r border-white/10 transition-transform md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}
            >
                <div className="h-16 flex items-center justify-between px-6 border-b border-white/10">
                    <Link href="/admin" onClick={onClose} className="flex items-center">
                        <span className="text-xl font-serif font-bold text-luxury-gold">Saudi Taxi</span>
                        <span className="ml-2 text-[10px] uppercase tracking-widest text-white/60 bg-white/10 px-2 py-0.5 rounded">Admin</span>
                    </Link>
                    <button onClick={onClose} className="md:hidden p-1 text-white/60 hover:text-white" aria-label="Close menu">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                    {navigation.map((item) => {
                        const active = isActive(item.href);
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                onClick={onClose}
                                aria-current={active ? 'page' : undefined}
                                className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors group ${active
                                    ? 'bg-luxury-gold text-black'
                                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                                    }`}
                            >
                                <item.icon className={`mr-3 h-5 w-5 ${active ? 'text-black' : 'text-gray-400 group-hover:text-white'}`} />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-white/10 space-y-1">
                    <a
                        href="/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center w-full px-4 py-3 text-sm font-medium text-gray-300 rounded-lg hover:bg-white/5 hover:text-white transition-colors"
                    >
                        <ExternalLink className="mr-3 h-5 w-5" />
                        View Website
                    </a>
                    <button
                        onClick={handleSignOut}
                        className="flex items-center w-full px-4 py-3 text-sm font-medium text-red-400 rounded-lg hover:bg-red-500/10 transition-colors"
                    >
                        <LogOut className="mr-3 h-5 w-5" />
                        Sign Out
                    </button>
                </div>
            </aside>
        </>
    );
}
