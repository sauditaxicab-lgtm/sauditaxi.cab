import { createClient } from '@/utils/supabase/server';
import PasswordForm from '@/components/admin/PasswordForm';

export const revalidate = 0;

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
    const { reset } = await searchParams;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    return (
        <div className="space-y-6 max-w-2xl">
            <div>
                <h1 className="text-2xl md:text-3xl font-bold font-serif text-gray-900">Settings</h1>
                <p className="text-gray-500">Your admin account.</p>
            </div>

            {reset && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
                    You opened a password reset link. Set your new password below.
                </div>
            )}

            <section className="bg-white rounded-xl border border-gray-200 p-5 space-y-1">
                <div className="text-xs font-bold text-gray-500 uppercase tracking-wide">Signed in as</div>
                <div className="font-medium text-gray-900">{user?.email}</div>
                {user?.last_sign_in_at && <div className="text-xs text-gray-500">Last sign-in: {new Date(user.last_sign_in_at).toLocaleString('en-GB', { timeZone: 'Asia/Riyadh' })}</div>}
            </section>

            <PasswordForm />

            <section className="bg-white rounded-xl border border-gray-200 p-5 text-sm text-gray-600 space-y-2">
                <h2 className="font-bold text-gray-900">Admin accounts</h2>
                <p>Only emails in the <code className="bg-gray-100 px-1 rounded">admin_users</code> table can open this panel. To add another admin:</p>
                <ol className="list-decimal ml-5 space-y-1">
                    <li>Supabase → Authentication → Users → <b>Add user</b> (email + password).</li>
                    <li>Supabase → SQL Editor: <code className="bg-gray-100 px-1 rounded">insert into admin_users (email) values (&apos;their@email.com&apos;);</code></li>
                </ol>
            </section>
        </div>
    );
}
