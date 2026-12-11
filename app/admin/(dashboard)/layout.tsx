import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import AdminShell from '@/components/admin/AdminShell';
import SignOutButton from '@/components/admin/SignOutButton';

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

    // Only emails in admin_users (supabase/secure_rls.sql) may use the panel.
    // Before that SQL is run the function does not exist yet, so nobody is locked out.
    const { data: isAdmin, error } = await supabase.rpc('is_admin');
    if (!error && isAdmin !== true) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 p-8 text-center space-y-4">
                    <ShieldAlert className="w-12 h-12 text-red-500 mx-auto" />
                    <h1 className="text-xl font-bold text-gray-900">No admin access</h1>
                    <p className="text-sm text-gray-600">
                        <span className="font-medium">{user.email}</span> is not an admin account. Ask the site owner to add this email to the admin list.
                    </p>
                    <SignOutButton />
                </div>
            </div>
        );
    }

    return <AdminShell email={user.email || 'Admin'}>{children}</AdminShell>;
}
