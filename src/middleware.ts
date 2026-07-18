import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Retrieve the session cookie
  const sessionToken = request.cookies.get('feedbackflow_session')?.value;

  // Define route targets
  const isAdminRoute = pathname.startsWith('/admin');
  const isLoginRoute = pathname.startsWith('/login');

  // Case 1: Attempting to access administrative workspace without session token
  if (isAdminRoute && !sessionToken) {
    const loginUrl = new URL('/login', request.url);
    // Append the original path as redirect query
    loginUrl.searchParams.set('redirect', pathname);
    loginUrl.searchParams.set('expired', 'true');
    return NextResponse.redirect(loginUrl);
  }

  // Case 2: Attempting to access login page while already authenticated
  if (isLoginRoute && sessionToken) {
    return NextResponse.redirect(new URL('/admin', request.url));
  }

  // Allow all other requests to pass through
  return NextResponse.next();
}

export const config = {
  /*
   * Match all paths except:
   * - api (checked inside Route Handlers for full Node crypto support)
   * - _next/static (static files)
   * - _next/image (image optimization)
   * - favicon.ico, SVGs, etc.
   */
  matcher: ['/admin/:path*', '/login'],
};
