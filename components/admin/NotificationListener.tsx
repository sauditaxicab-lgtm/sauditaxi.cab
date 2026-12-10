'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

export default function NotificationListener() {
    const router = useRouter();
    // One client per mount, otherwise the realtime channel re-subscribes on every render.
    const [supabase] = useState(() => createClient());

    // Two-tone chime generated in the browser (an external sound file is blocked by the CSP media-src rule).
    const playNotificationSound = () => {
        try {
            const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            const ctx = new Ctx();
            [880, 1320].forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                const start = ctx.currentTime + i * 0.18;
                osc.frequency.value = freq;
                gain.gain.setValueAtTime(0.25, start);
                gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
                osc.connect(gain).connect(ctx.destination);
                osc.start(start);
                osc.stop(start + 0.35);
            });
            setTimeout(() => ctx.close(), 1000);
        } catch {
            // Browsers may block audio until the admin has interacted with the page.
        }
    };

    useEffect(() => {
        // Channel for realtime updates
        const channel = supabase
            .channel('admin-dashboard')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'bookings'
                },
                (payload) => {
                    
                    playNotificationSound();
                    toast.success('🚗 New Booking Received!', {
                        description: `From: ${payload.new.pickup_location} | To: ${payload.new.destination}`,
                        duration: 5000,
                        action: {
                            label: 'View',
                            onClick: () => router.push('/admin/bookings')
                        }
                    });
                    router.refresh();
                }
            )
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'contact_submissions'
                },
                (payload) => {
                    
                    playNotificationSound();
                    toast.success('💬 New Message Received!', {
                        description: `From: ${payload.new.name} | Subject: ${payload.new.subject}`,
                        duration: 5000,
                        action: {
                            label: 'View',
                            onClick: () => router.push('/admin/messages')
                        }
                    });
                    router.refresh();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [router, supabase]);

    return null; // Invisible component
}
