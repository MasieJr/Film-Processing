import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { verifySession, SESSION_COOKIE } from "@/lib/auth/session";

export function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = verifySession(token);
  const pathname = request.nextUrl.pathname;
  const adminMatch = pathname.startsWith("/admin");
  const isAdminRoute = Boolean(adminMatch);
  const isLoginRoute = pathname === "/login";
  if (isAdminRoute) {
    if (!session) {
      const response = NextResponse.redirect(new URL("/login", request.url));
      response.cookies.delete(SESSION_COOKIE);
      return response;
    }
  }
  if (isLoginRoute && session) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  if (token && !session) {
    const response = NextResponse.next();
    response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/login"],
};
