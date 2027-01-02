import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  if (!request.cookies.has("jireh_refresh")) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/clientes/:path*", "/agenda/:path*", "/tickets/:path*", "/servicios/:path*", "/usuarios/:path*", "/perfil/:path*"] };
