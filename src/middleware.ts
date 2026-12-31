import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { resolveCategoryRedirect } from "@/lib/category-redirects";
import { publicOriginFromHeaders, toRelativeCallback } from "@/lib/public-origin";

function publicUrl(request: NextRequest, pathname: string, search = ""): URL {
    const origin = publicOriginFromHeaders(request.headers, request.nextUrl.host);
    const url = new URL(pathname, origin);
    if (search) {
        const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
        params.forEach((value, key) => url.searchParams.set(key, value));
    }
    return url;
}

function signInRedirect(request: NextRequest): NextResponse {
    const callbackPath = toRelativeCallback(
        `${request.nextUrl.pathname}${request.nextUrl.search}`,
        "/",
    );
    const url = publicUrl(request, "/auth/signin/");
    url.searchParams.set("callbackUrl", callbackPath);
    return NextResponse.redirect(url);
}

export async function middleware(request: NextRequest) {
    const { pathname, searchParams } = request.nextUrl;

    const categoryDestination = resolveCategoryRedirect(pathname);
    if (categoryDestination) {
        const url = publicUrl(request, categoryDestination, request.nextUrl.search);
        return NextResponse.redirect(url, 301);
    }

    if (pathname === "/auth/signin" || pathname === "/auth/signin/") {
        const rawCallback = searchParams.get("callbackUrl");
        if (rawCallback) {
            const relative = toRelativeCallback(rawCallback, "/dashboard/");
            if (relative !== rawCallback) {
                const url = publicUrl(request, "/auth/signin/");
                url.searchParams.set("callbackUrl", relative);
                return NextResponse.redirect(url);
            }
        }
    }

    // The about page lives at /about-us/. Keep the old path as a real 301.
    if (pathname === "/about" || pathname === "/about/") {
        return NextResponse.redirect(publicUrl(request, "/about-us/"), 301);
    }

    // 1. ADMIN PROTECTION
    if (pathname.startsWith("/admin/")) {
        const token = await getToken({
            req: request,
            secret: process.env.NEXTAUTH_SECRET,
        });

        if (!token || token.role !== "ADMIN") {
            return signInRedirect(request);
        }
        return NextResponse.next();
    }

    // 1.1 DASHBOARD PROTECTION
    if (pathname.startsWith("/dashboard/")) {
        const token = await getToken({
            req: request,
            secret: process.env.NEXTAUTH_SECRET,
        });

        if (!token) {
            return signInRedirect(request);
        }
        return NextResponse.next();
    }

    // 2. EXEMPTIONS (Static assets, Auth, API)
    if (
        pathname.startsWith("/_next") ||
        pathname.startsWith("/api") ||
        pathname.startsWith("/auth") ||
        pathname.includes("favicon.ico") ||
        pathname.includes(".")
    ) {
        return NextResponse.next();
    }

    // 4. TRAILING SLASH ENFORCEMENT
    if (pathname !== "/" && !pathname.endsWith("/") && !pathname.includes(".")) {
        const url = publicUrl(request, `${pathname}/`);
        searchParams.forEach((value, key) => url.searchParams.set(key, value));
        return NextResponse.redirect(url);
    }

    return NextResponse.next();
}

// 6. MATCHER (Must be global to catch the root '/')
export const config = {
    matcher: [
        "/((?!api|_next|favicon.ico|sitemap.xml|robots.txt).*)",
    ],
};
