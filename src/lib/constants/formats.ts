export const FORMAT_LABELS: Record<string, string> = {
    POLICY_BRIEF: "Policy Brief",
    STRATEGIC_REPORT: "Research Report",
    COMMENTARY: "Commentary",
    SCENARIO_ANALYSIS: "Scenario Analysis",
    RISK_ASSESSMENT: "Risk Outlook",
    DATA_INSIGHT: "Data Insight",
    ANNUAL_OUTLOOK: "Annual Outlook",
    POLICY_TOOLKIT: "Policy Toolkit",
    NEWS_BRIEF: "In Brief",
    CURRENT_AFFAIRS: "In Brief",
};

/** Formats offered in the editor and on public format listings. */
export const PUBLIC_FORMATS = [
    "POLICY_BRIEF",
    "STRATEGIC_REPORT",
    "COMMENTARY",
    "SCENARIO_ANALYSIS",
    "RISK_ASSESSMENT",
    "DATA_INSIGHT",
    "ANNUAL_OUTLOOK",
    "NEWS_BRIEF",
] as const;

export type PublicFormat = (typeof PUBLIC_FORMATS)[number];

export const FORMAT_SLUGS: Record<PublicFormat, string> = {
    POLICY_BRIEF: "policy-brief",
    STRATEGIC_REPORT: "research-report",
    COMMENTARY: "commentary",
    SCENARIO_ANALYSIS: "scenario-analysis",
    RISK_ASSESSMENT: "risk-outlook",
    DATA_INSIGHT: "data-insight",
    ANNUAL_OUTLOOK: "annual-outlook",
    NEWS_BRIEF: "in-brief",
};

export const FORMAT_DESCRIPTIONS: Record<PublicFormat, string> = {
    POLICY_BRIEF: "Concise recommendations for a specific policy decision.",
    STRATEGIC_REPORT: "Longer research on a major international or policy question.",
    COMMENTARY: "A signed argument on a current issue.",
    SCENARIO_ANALYSIS: "Structured comparison of plausible future paths.",
    RISK_ASSESSMENT: "An assessment of risks, exposure, and likely consequences.",
    DATA_INSIGHT: "A short analysis built around a defined set of figures.",
    ANNUAL_OUTLOOK: "A yearly view of the issues likely to shape the period ahead.",
    NEWS_BRIEF: "A short note on a recent development.",
};

/** Enum values that should be counted and listed under one public format. */
export function formatsForPublicListing(format: PublicFormat): string[] {
    if (format === "NEWS_BRIEF") return ["NEWS_BRIEF", "CURRENT_AFFAIRS"];
    return [format];
}

export function publicFormatFromSlug(slug: string): PublicFormat | null {
    const normalized = slug.replace(/^\/+|\/+$/g, "").toLowerCase();
    const match = (Object.entries(FORMAT_SLUGS) as Array<[PublicFormat, string]>).find(
        ([, value]) => value === normalized,
    );
    return match?.[0] ?? null;
}

export function formatLabel(format: string | null | undefined): string {
    if (!format) return "Analysis";
    return FORMAT_LABELS[format] || "Analysis";
}

/** Map legacy stored values onto the format the editor now offers. */
export function editorFormat(format: string | null | undefined): string {
    if (format === "CURRENT_AFFAIRS") return "NEWS_BRIEF";
    if (format && (PUBLIC_FORMATS as readonly string[]).includes(format)) return format;
    if (format === "POLICY_TOOLKIT") return "POLICY_TOOLKIT";
    return "COMMENTARY";
}

export const REGION_LABELS: Record<string, string> = {
    GLOBAL: "Global",
    MENA: "Middle East & North Africa",
    APAC: "Asia-Pacific",
    EUROPE: "Europe",
    AMERICAS: "Americas",
    AFRICA: "Africa",
};
