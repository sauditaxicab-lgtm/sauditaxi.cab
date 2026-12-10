import Link from 'next/link';
import { createClient } from '@/utils/supabase/server';
import { MessageSquare, Mail, Clock } from 'lucide-react';
import MessageActions from '@/components/admin/MessageActions';
import { formatDateTime } from '@/components/admin/StatusBadge';

export const revalidate = 0;

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
    const { filter } = await searchParams;
    const showUnread = filter === 'unread';
    const supabase = await createClient();

    const { data, error } = await supabase
        .from('contact_submissions')
        .select('*')
        .order('created_at', { ascending: false });

    const all = data || [];
    const isRead = (m: { status?: string | null }) => m.status === 'read';
    const unreadCount = all.filter((m) => !isRead(m)).length;
    const messages = showUnread ? all.filter((m) => !isRead(m)) : all;

    const tab = (active: boolean) =>
        `px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${active ? 'bg-luxury-black text-white border-luxury-black' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'}`;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold font-serif text-gray-900">Messages</h1>
                    <p className="text-gray-500">Enquiries sent through the contact form.</p>
                </div>
                <div className="flex gap-2">
                    <Link href="/admin/messages" className={tab(!showUnread)}>All <span className="opacity-60 ml-1">{all.length}</span></Link>
                    <Link href="/admin/messages?filter=unread" className={tab(showUnread)}>Unread <span className="opacity-60 ml-1">{unreadCount}</span></Link>
                </div>
            </div>

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">Could not load messages: {error.message}</div>
            )}

            <div className="grid gap-4">
                {messages.map((msg) => {
                    const read = isRead(msg);
                    return (
                        <div key={msg.id} className={`bg-white rounded-xl shadow-sm border p-5 md:p-6 ${read ? 'border-gray-200' : 'border-gray-200 border-l-4 border-l-luxury-gold'}`}>
                            <div className="flex flex-col md:flex-row gap-5">
                                <div className="md:w-60 shrink-0">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-bold text-lg shrink-0">
                                            {(msg.name || '?').charAt(0).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="font-bold text-gray-900 truncate">{msg.name}</h3>
                                            <a href={`mailto:${msg.email}`} className="flex items-center text-xs text-gray-500 hover:text-luxury-gold truncate">
                                                <Mail className="w-3 h-3 mr-1 shrink-0" />{msg.email}
                                            </a>
                                        </div>
                                    </div>
                                    <div className="text-xs text-gray-400 mt-3 flex items-center">
                                        <Clock className="w-3 h-3 mr-1" />{formatDateTime(msg.created_at)}
                                    </div>
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-2">
                                        {!read && <span className="px-2 py-0.5 rounded-full bg-luxury-gold/15 text-[10px] font-bold uppercase text-yellow-800">New</span>}
                                        <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wide">{msg.subject}</h4>
                                    </div>
                                    <p className="text-gray-600 leading-relaxed whitespace-pre-wrap break-words">{msg.message}</p>
                                </div>

                                <div className="md:pl-4 md:border-l border-gray-100">
                                    <MessageActions id={msg.id} email={msg.email} subject={msg.subject} isRead={read} />
                                </div>
                            </div>
                        </div>
                    );
                })}
                {messages.length === 0 && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center text-gray-500 flex flex-col items-center">
                        <MessageSquare className="w-12 h-12 text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900">{showUnread ? 'All caught up' : 'No messages'}</h3>
                        <p>{showUnread ? 'There are no unread messages.' : 'Your inbox is empty.'}</p>
                    </div>
                )}
            </div>
        </div>
    );
}
