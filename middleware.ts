import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose'

const publicRoutes = ['/login', '/signup', '/api/auth/login', '/api/auth/signup']
const secret = new TextEncoder().encode(process.env.JWT_ACCESS_SECRET!)

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Allow public routes
  if (publicRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next()
  }

  // Allow API auth routes (refresh, logout, etc.)
  if (pathname.startsWith('/api/auth/')) {
    return NextResponse.next()
  }

  // Check access token from cookie
  const accessToken = req.cookies.get('accessToken')?.value

  if (accessToken) {
    try {
      await jwtVerify(accessToken, secret)
      // Token valid — allow access
      return NextResponse.next()
    } catch {
      // Token expired — try refresh (handled client-side)
      // Redirect to login
      const loginUrl = new URL('/login', req.url)
      loginUrl.searchParams.set('redirect', pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  // No token at all
  const loginUrl = new URL('/login', req.url)
  loginUrl.searchParams.set('redirect', pathname)
  return NextResponse.redirect(loginUrl)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
