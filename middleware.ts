import { createServerClient, type CookieOptions } from "@supabase/ssr";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value,
            ...options,
          });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          response.cookies.set({
            name,
            value,
            ...options,
          });
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value: "",
            ...options,
          });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          response.cookies.set({
            name,
            value: "",
            ...options,
          });
        },
      },
    }
  );

  // Protected routes
  const isProtectedRoute =
    request.nextUrl.pathname.startsWith("/instructor") ||
    request.nextUrl.pathname.startsWith("/student");

  if (isProtectedRoute) {
    // Try getSession() first - it reads from cookies directly
    const {
      data: { session },
    } = await supabase.auth.getSession();

    // If no session, try getUser() which refreshes the session if needed
    if (!session) {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      // If still no user or error, redirect to login
      if (!user || error) {
        const redirectUrl = new URL("/login", request.url);
        redirectUrl.searchParams.set(
          "redirectedFrom",
          request.nextUrl.pathname
        );
        return NextResponse.redirect(redirectUrl);
      }
    }
  }

  return response;
}

export const config = {
  matcher: ["/instructor/:path*", "/student/:path*"],
};
