import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import AdminShell from '@/components/admin/AdminShell';

export const metadata: Metadata = {
    title: { absolute: 'Admin | Saudi Taxi' },
    robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/admin/login');
    }

    return <AdminShell email={user.email || 'Admin'}>{children}</AdminShell>;
}
