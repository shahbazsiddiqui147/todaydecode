const CANONICAL_ORIGIN = "https://www.todaydecode.com";

const INTERNAL_HOSTS = new Set([
    "0.0.0.0",
    "127.0.0.1",
    "localhost",
    "::1",
    "[::1]",
    "::",
    "[::]",
]);

function hostnameOf(host: string): string {
    const trimmed = host.trim().toLowerCase();
    if (trimmed.startsWith("[")) {
        const end = trimmed.indexOf("]");
        return end === -1 ? trimmed : trimmed.slice(0, end + 1);
    }
    return trimmed.split(":")[0] || trimmed;
}

export function isInternalHost(host: string | null | undefined): boolean {
    if (!host) return true;
    return INTERNAL_HOSTS.has(hostnameOf(host));
}

function originFromUrl(value: string | undefined): string | null {
    if (!value) return null;
    try {
        const url = new URL(value);
        if (url.protocol !== "http:" && url.protocol !== "https:") return null;
        if (isInternalHost(url.host)) return null;
        return url.origin;
    } catch {
        return null;
    }
}

/** Public site origin from runtime env. Never returns a container bind address. */
export function configuredPublicOrigin(): string {
    return (
        originFromUrl(process.env.NEXTAUTH_URL) ||
        originFromUrl(process.env.AUTH_URL) ||
        originFromUrl(process.env.NEXT_PUBLIC_SITE_URL) ||
        CANONICAL_ORIGIN
    );
}

type HeaderReader = {
    get(name: string): string | null;
};

/**
 * Origin visitors should see. Prefer NEXTAUTH_URL, then forwarded host headers,
 * then the request host when it is already public.
 */
export function publicOriginFromHeaders(
    headers: HeaderReader,
    requestHost?: string | null,
): string {
    const configured =
        originFromUrl(process.env.NEXTAUTH_URL) ||
        originFromUrl(process.env.AUTH_URL) ||
        originFromUrl(process.env.NEXT_PUBLIC_SITE_URL);
    if (configured) return configured;

    const forwardedHost = headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const hostHeader = headers.get("host")?.split(",")[0]?.trim();
    const candidate = forwardedHost || hostHeader || requestHost || "";
    if (candidate && !isInternalHost(candidate)) {
        const forwardedProto = headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
        const proto = forwardedProto === "http" || forwardedProto === "https"
            ? forwardedProto
            : "https";
        return `${proto}://${candidate}`;
    }

    return CANONICAL_ORIGIN;
}

function decodeRepeatedly(value: string): string {
    let current = value.trim();
    for (let i = 0; i < 3; i += 1) {
        try {
            const decoded = decodeURIComponent(current);
            if (decoded === current) break;
            current = decoded;
        } catch {
            break;
        }
    }
    return current;
}

/**
 * Reduce a callbackUrl to a same-site path. Absolute URLs, including
 * https://0.0.0.0:3000/admin/, become their path so login cannot leave the site.
 */
export function toRelativeCallback(
    value: string | null | undefined,
    fallback = "/",
): string {
    if (!value) return fallback;
    const current = decodeRepeatedly(value);
    if (!current) return fallback;

    if (current.startsWith("/") && !current.startsWith("//")) {
        return current;
    }

    try {
        const url = new URL(current);
        const path = `${url.pathname}${url.search}${url.hash}`;
        if (!path.startsWith("/") || path.startsWith("//")) return fallback;
        return path;
    } catch {
        return fallback;
    }
}
