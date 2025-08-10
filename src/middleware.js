import { NextResponse } from 'next/server';

export function middleware(request) {
  // Simple middleware that doesn't rely on auth for now
  // Authentication will be handled at the API/page level
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/checkout/:path*',
    '/profile/:path*',
    '/orders/:path*',
    '/:path*',
  ],
};
