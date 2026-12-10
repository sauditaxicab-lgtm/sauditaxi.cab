"use client";

import { Trash2, Check, Mail, Loader2, MailOpen } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface MessageActionsProps {
    id: string;
    email?: string | null;
    subject?: string | null;
    isRead: boolean;
}

// contact_submissions has no `read` column: read state is stored in `status` ('new' | 'read').
export default function MessageActions({ id, email, subject, isRead }: MessageActionsProps) {
    const [busy, setBusy] = useState<string | null>(null);
    const router = useRouter();

    const toggleRead = async () => {
        setBusy('read');
        const { error } = await createClient()
            .from('contact_submissions')
            .update({ status: isRead ? 'new' : 'read' })
            .eq('id', id);
        setBusy(null);
        if (error) return toast.error('Update failed: ' + error.message);
        router.refresh();
    };

    const handleDelete = async () => {
        if (!confirm('Delete this message permanently?')) return;
        setBusy('delete');
        const { error } = await createClient().from('contact_submissions').delete().eq('id', id);
        setBusy(null);
        if (error) return toast.error('Delete failed: ' + error.message);
        toast.success('Message deleted');
        router.refresh();
    };

    return (
        <div className="flex md:flex-col gap-2">
            {email && (
                <a
                    href={`mailto:${email}?subject=${encodeURIComponent('Re: ' + (subject || 'Your enquiry'))}`}
                    className="inline-flex items-center justify-center gap-1.5 px-3 h-8 rounded-md bg-luxury-black text-white text-xs font-medium hover:bg-black/80"
                >
                    <Mail className="w-4 h-4" /> Reply
                </a>
            )}
            <Button size="sm" variant="outline" onClick={toggleRead} disabled={!!busy}
                className="text-green-700 border-green-200 hover:bg-green-50" title={isRead ? 'Mark as unread' : 'Mark as read'}>
                {busy === 'read' ? <Loader2 className="w-4 h-4 animate-spin" /> : isRead ? <MailOpen className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                <span className="ml-1">{isRead ? 'Unread' : 'Read'}</span>
            </Button>
            <Button size="sm" variant="outline" onClick={handleDelete} disabled={!!busy}
                className="text-red-600 border-red-200 hover:bg-red-50" title="Delete message">
                {busy === 'delete' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            </Button>
        </div>
    );
}
