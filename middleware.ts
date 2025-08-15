import { createSupabaseMiddlewareClient } from './lib/supabase/middleware';
import { NextRequest, NextResponse } from 'next/server';

export async function middleware(request: NextRequest) {
  const { supabase, response } = createSupabaseMiddlewareClient(request);
  await supabase.auth.getSession();
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - any files in the public folder that are not API routes
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
