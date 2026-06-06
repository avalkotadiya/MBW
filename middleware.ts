import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, expectedAdminToken } from "@/lib/admin/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // The login page must stay reachable.
  if (pathname === "/admin/login") return NextResponse.next();

  const expected = await expectedAdminToken();
  const token = request.cookies.get(ADMIN_COOKIE)?.value;

  if (!expected || token !== expected) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("from", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
