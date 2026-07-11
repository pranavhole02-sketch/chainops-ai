import { NextResponse, type NextRequest } from "next/server";

const AUTH_COOKIE_NAME = "chainops_session";
const LEGACY_WORKSPACE_ID = "demo-workspace";

function tokenWorkspaceIds(token: string): string[] {
  try {
    const payload = token.split(".")[1];
    if (!payload) {
      return [];
    }
    const decoded = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))) as {
      workspace_ids?: unknown;
    };
    return Array.isArray(decoded.workspace_ids) ? decoded.workspace_ids.map(String) : [];
  } catch {
    return [];
  }
}

export function middleware(request: NextRequest) {
  const session = request.cookies.get(AUTH_COOKIE_NAME);
  if (session) {
    if (tokenWorkspaceIds(session.value).includes(LEGACY_WORKSPACE_ID)) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
      const response = NextResponse.redirect(loginUrl);
      response.cookies.delete(AUTH_COOKIE_NAME);
      return response;
    }
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/app/:path*"]
};
