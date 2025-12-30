import { NextRequest, NextResponse } from 'next/server';

// Define public routes that don't require authentication
const publicRoutes = ['/auth/signin', '/auth/signup', '/api/hello'];

export function middleware(request: NextRequest) {
  // Check if the route is public
  const isPublicRoute = publicRoutes.some(route =>
    request.nextUrl.pathname === route ||
    request.nextUrl.pathname.startsWith(route + '/')
  );

  // For protected routes, we'll allow the request to proceed to the page
  // The page will then handle the authentication check client-side
  // This is because we're using localStorage for auth tokens, which is client-side only

  // If it's a public route, allow it
  if (isPublicRoute) {
    return NextResponse.next();
  }

  // For protected routes, allow the request to proceed
  // Authentication will be handled client-side in the components
  return NextResponse.next();
}

// Apply middleware to specific paths
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - auth pages (handled separately)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|auth).*)',
  ],
};