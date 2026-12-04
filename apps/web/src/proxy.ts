import { getSessionCookie } from "better-auth/cookies";
import { NextRequest, NextResponse } from "next/server";

/**
 * Optimistic navigation guard only. The Express API still validates the real
 * session from its HttpOnly cookie for every protected data operation.
 */
export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const needsSession = pathname.startsWith("/w/") || pathname === "/onboarding";
  if (!needsSession) return NextResponse.next();

  const sessionCookie = getSessionCookie(request);
  if (sessionCookie) return NextResponse.next();

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("redirect", `${pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/w/:path*", "/onboarding"],
};
