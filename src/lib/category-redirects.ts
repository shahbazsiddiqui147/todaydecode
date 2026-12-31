/** Old public category paths and the permanent destination for each. */
export const CATEGORY_REDIRECTS: Record<string, string> = {
    "/geopolitics/": "/geopolitics-and-international-relations/",
    "/global-economy/": "/global-economy-and-trade/",
    "/security-and-defense/": "/conflict-peace-and-security/",
    "/governance-and-politics/": "/governance-and-democracy/",
    "/technology-and-strategic-innovation/": "/technology-and-ai-policy/",
    "/energy-and-resources/": "/energy-climate-and-resources/",
    "/society-and-demographics/": "/society-migration-and-development/",
    "/intelligence-briefs/": "/crisis-and-humanitarian-affairs/",
    "/strategic-reports/": "/",
    "/data-center/": "/",
};

function withTrailingSlash(pathname: string): string {
    if (!pathname || pathname === "/") return "/";
    return pathname.endsWith("/") ? pathname : `${pathname}/`;
}

/**
 * Map an old category URL, including article paths under that category,
 * to its permanent destination. Returns null when the path is unchanged.
 */
export function resolveCategoryRedirect(pathname: string): string | null {
    const normalized = withTrailingSlash(pathname);

    for (const [from, to] of Object.entries(CATEGORY_REDIRECTS)) {
        if (normalized === from) return to;
        if (!normalized.startsWith(from)) continue;

        const rest = normalized.slice(from.length);
        if (!rest) return to;

        // Retired format-like categories send every nested URL to the homepage.
        if (to === "/") return "/";

        return `${to}${rest}`;
    }

    return null;
}
