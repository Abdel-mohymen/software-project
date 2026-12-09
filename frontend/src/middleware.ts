import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Public itinerary browsing & details are intentionally accessible without login
  if (pathname.startsWith('/itineraries/public')) {
    return NextResponse.next();
  }

  const hasAuthCookie =
    Boolean(request.cookies.get('access_token')?.value) ||
    Boolean(request.cookies.get('refresh_token')?.value);

  if (!hasAuthCookie) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/moderator/:path*',
    '/bookings/:path*',
    '/checkout/:path*',
    '/itineraries',
    '/itineraries/:path*',
    '/profile/:path*',
    '/notifications/:path*',
    '/change-password/:path*',
    '/blog/editor/:path*',
  ],
};
