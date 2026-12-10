import { type NextRequest } from 'next/server'
import { updateSession } from '@/utils/supabase/middleware'

// Refreshes the Supabase session cookie and guards /admin routes.
export async function proxy(request: NextRequest) {
    return updateSession(request)
}

export const config = {
    matcher: ['/admin', '/admin/:path*'],
}
