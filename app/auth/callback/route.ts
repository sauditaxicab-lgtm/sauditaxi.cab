import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/utils/supabase/server';

/** Finishes a Supabase email link (password reset) and sends the admin on. */
export async function GET(req: NextRequest) {
    const code = req.nextUrl.searchParams.get('code');
    const nextParam = req.nextUrl.searchParams.get('next') || '/admin/';
    // Only ever redirect inside the admin panel.
    const next = /^\/admin(\/|$)/.test(nextParam) ? nextParam : '/admin/';

    if (code) {
        const supabase = await createClient();
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (!error) return NextResponse.redirect(new URL(next, req.url));
    }
    return NextResponse.redirect(new URL('/admin/login/?error=link', req.url));
}
