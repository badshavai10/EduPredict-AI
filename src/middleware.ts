import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { normalizeRole } from '@/lib/auth/permissions';

const ADMIN_ONLY_ROUTES = ['/team-management', '/model-performance'];
const STAFF_ONLY_ROUTES = ['/dashboard', '/students', '/student-risk-list', '/upload-dataset'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminRoute = ADMIN_ONLY_ROUTES.some((r) => pathname.startsWith(r));
  const isStaffRoute = STAFF_ONLY_ROUTES.some((r) => pathname.startsWith(r));

  if (!isAdminRoute && !isStaffRoute) {
    return NextResponse.next();
  }

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (!token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  const role = normalizeRole(token.role as string | undefined);

  if (isAdminRoute && role !== 'ADMIN') {
    const fallback = role === 'STUDENT' ? '/my-progress' : '/dashboard';
    return NextResponse.redirect(new URL(fallback, request.url));
  }

  if (isStaffRoute && role === 'STUDENT') {
    return NextResponse.redirect(new URL('/my-progress', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/students/:path*',
    '/student-risk-list/:path*',
    '/upload-dataset/:path*',
    '/team-management/:path*',
    '/model-performance/:path*',
  ],
};
