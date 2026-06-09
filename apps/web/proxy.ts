import { NextRequest, NextResponse } from "next/server"

import {
  AUTH_ROUTES,
  PROTECTED_ROUTE_PREFIXES,
  ROUTES,
} from "@/constants/routes"

const SESSION_COOKIE_NAME =
  process.env.NEXT_PUBLIC_SESSION_COOKIE_NAME ?? "session"

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl

  const session = request.cookies.get(SESSION_COOKIE_NAME)?.value

  const isAuthenticated = Boolean(session)

  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route))

  const isProtectedRoute = PROTECTED_ROUTE_PREFIXES.some((route) =>
    pathname.startsWith(route)
  )

  // Logged in user visiting login/register
  if (isAuthenticated && (isAuthRoute || pathname === ROUTES.HOME)) {
    return NextResponse.redirect(new URL(ROUTES.DASHBOARD.ME, request.url))
  }

  // Guest visiting protected route or logout
  if (!isAuthenticated && (isProtectedRoute || pathname === ROUTES.LOGOUT)) {
    const loginUrl = new URL(ROUTES.LOGIN, request.url)

    loginUrl.searchParams.set("redirect", pathname)

    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
