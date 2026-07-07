import { NextResponse, type NextRequest } from "next/server";

const AUTH_COOKIE_NAME = "chainops_session";

export function middleware(request: NextRequest) {
  const session = request.cookies.get(AUTH_COOKIE_NAME);
  if (session) {
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/app/:path*"]
};
