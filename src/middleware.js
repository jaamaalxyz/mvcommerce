import { auth } from '@/lib/auth-config';
import { NextResponse } from 'next/server';

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const isAdmin = req.auth?.user?.role === 'admin';

  // Protect admin routes
  if (nextUrl.pathname.startsWith('/admin')) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL('/login', nextUrl));
    }
    if (!isAdmin) {
      return NextResponse.redirect(new URL('/', nextUrl));
    }
  }

  // Protect checkout and profile routes
  if (
    ['/checkout', '/profile', '/orders'].some((route) =>
      nextUrl.pathname.startsWith(route)
    )
  ) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL('/login', nextUrl));
    }
  }

  // Redirect logged-in users away from auth pages
  if (
    (nextUrl.pathname === '/login' || nextUrl.pathname === '/sign-up') &&
    isLoggedIn
  ) {
    return NextResponse.redirect(new URL('/', nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    '/admin/:path*',
    '/checkout/:path*',
    '/profile/:path*',
    '/orders/:path*',
    '/:path*',
  ],
};
