import { createClient } from '@/utils/supabase/server';
import { MessageSquare, Car, FileText, ArrowRight, Clock, PenSquare, Inbox } from 'lucide-react';
import Link from 'next/link';
import StatusBadge, { formatDateTime } from '@/components/admin/StatusBadge';

export const revalidate = 0;

export default async function AdminDashboard() {
    const supabase = await createClient();

    const [bookings, pending, messages, unread, posts, recentBookings, recentMessages] = await Promise.all([
        supabase.from('bookings').select('*', { count: 'exact', head: true }),
        supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('contact_submissions').select('*', { count: 'exact', head: true }),
        supabase.from('contact_submissions').select('*', { count: 'exact', head: true }).or('status.is.null,status.neq.read'),
        supabase.from('posts').select('*', { count: 'exact', head: true }),
        supabase.from('bookings').select('id, pickup_location, destination, vehicle, status, created_at').order('created_at', { ascending: false }).limit(5),
        supabase.from('contact_submissions').select('id, name, subject, status, created_at').order('created_at', { ascending: false }).limit(5),
    ]);

    const stats = [
        { label: 'Pending Bookings', value: pending.count ?? 0, sub: `${bookings.count ?? 0} total bookings`, icon: Clock, href: '/admin/bookings', accent: 'border-l-yellow-400 text-yellow-600' },
        { label: 'Unread Messages', value: unread.count ?? 0, sub: `${messages.count ?? 0} total messages`, icon: MessageSquare, href: '/admin/messages?filter=unread', accent: 'border-l-blue-500 text-blue-600' },
        { label: 'Blog Posts', value: posts.count ?? 0, sub: 'Manage content', icon: FileText, href: '/admin/blog', accent: 'border-l-purple-500 text-purple-600' },
    ];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl md:text-3xl font-serif font-bold text-luxury-black">Dashboard</h1>
                <p className="text-gray-500 mt-1">What needs your attention today.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {stats.map((s) => (
                    <Link key={s.label} href={s.href} className={`group bg-white rounded-xl border border-gray-200 border-l-4 ${s.accent.split(' ')[0]} p-5 shadow-sm hover:shadow-md transition-shadow`}>
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">{s.label}</span>
                            <s.icon className={`h-5 w-5 ${s.accent.split(' ')[1]}`} />
                        </div>
                        <div className="text-3xl font-bold text-gray-900 mt-2">{s.value}</div>
                        <div className="flex items-center text-xs text-gray-500 mt-1">
                            {s.sub}<ArrowRight className="w-3 h-3 ml-1 group-hover:translate-x-1 transition-transform" />
                        </div>
                    </Link>
                ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
                        <h2 className="font-bold text-gray-900 flex items-center gap-2"><Car className="w-4 h-4 text-gray-400" /> Latest Bookings</h2>
                        <Link href="/admin/bookings" className="text-xs font-semibold text-luxury-gold hover:underline">View all</Link>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {(recentBookings.data || []).map((b) => (
                            <Link key={b.id} href={`/admin/bookings/${b.id}`} className="p-4 flex items-center justify-between gap-3 hover:bg-gray-50">
                                <div className="min-w-0">
                                    <div className="font-medium text-gray-900 text-sm truncate">{b.pickup_location} → {b.destination}</div>
                                    <div className="text-xs text-gray-500">{formatDateTime(b.created_at)} · {b.vehicle}</div>
                                </div>
                                <StatusBadge status={b.status} />
                            </Link>
                        ))}
                        {(recentBookings.data || []).length === 0 && <div className="p-8 text-center text-gray-400 text-sm">No bookings yet.</div>}
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
                        <h2 className="font-bold text-gray-900 flex items-center gap-2"><Inbox className="w-4 h-4 text-gray-400" /> Latest Messages</h2>
                        <Link href="/admin/messages" className="text-xs font-semibold text-luxury-gold hover:underline">View all</Link>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {(recentMessages.data || []).map((m) => (
                            <Link key={m.id} href="/admin/messages" className="p-4 flex items-center justify-between gap-3 hover:bg-gray-50">
                                <div className="min-w-0">
                                    <div className={`text-sm truncate ${m.status === 'read' ? 'text-gray-700' : 'font-semibold text-gray-900'}`}>{m.name} — {m.subject}</div>
                                    <div className="text-xs text-gray-500">{formatDateTime(m.created_at)}</div>
                                </div>
                                {m.status !== 'read' && <span className="h-2 w-2 rounded-full bg-luxury-gold shrink-0" />}
                            </Link>
                        ))}
                        {(recentMessages.data || []).length === 0 && <div className="p-8 text-center text-gray-400 text-sm">No messages yet.</div>}
                    </div>
                </div>
            </div>

            <Link href="/admin/blog/create" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-luxury-gold text-black font-semibold text-sm hover:bg-luxury-gold/90">
                <PenSquare className="w-4 h-4" /> Write a new blog post
            </Link>
        </div>
    );
}
