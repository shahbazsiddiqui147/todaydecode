import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { constructMetadata } from "@/lib/seo";
import { EmptyState } from "@/components/home/empty-state";
import {
    FORMAT_DESCRIPTIONS,
    FORMAT_SLUGS,
    PUBLIC_FORMATS,
    formatLabel,
    formatsForPublicListing,
} from "@/lib/constants/formats";

export const metadata = constructMetadata({
    title: "Publication formats",
    description: "Browse Today Decode publications by format, including policy briefs, research reports, and commentary.",
    path: "/formats/",
});

export default async function FormatsPage() {
    let counts: Record<string, number> = {};

    try {
        const grouped = await prisma.article.groupBy({
            by: ["format"],
            where: { status: "PUBLISHED" },
            _count: { format: true },
        });
        counts = Object.fromEntries(grouped.map((row) => [row.format, row._count.format]));
    } catch (error) {
        console.error("Format listing unavailable:", error);
    }

    return (
        <div className="max-w-6xl mx-auto px-6 py-16 space-y-10">
            <div className="space-y-3">
                <p className="text-xs uppercase tracking-widest text-[#22D3EE]">Publications</p>
                <h1 className="text-4xl font-semibold tracking-tight">Formats</h1>
                <p className="text-muted-foreground max-w-2xl leading-relaxed">
                    Today Decode publishes several kinds of work, from short notes to longer research reports.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PUBLIC_FORMATS.map((format) => {
                    const count = formatsForPublicListing(format).reduce(
                        (sum, key) => sum + (counts[key] || 0),
                        0,
                    );
                    return (
                        <Link
                            key={format}
                            href={`/formats/${FORMAT_SLUGS[format]}/`}
                            className="rounded-2xl border border-border bg-card p-6 hover:border-[#22D3EE]/40 transition-colors"
                        >
                            <h2 className="text-xl font-semibold">{formatLabel(format)}</h2>
                            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                                {FORMAT_DESCRIPTIONS[format]}
                            </p>
                            <p className="mt-4 text-xs text-slate-500">
                                {count} {count === 1 ? "article" : "articles"}
                            </p>
                        </Link>
                    );
                })}
            </div>

            {PUBLIC_FORMATS.every((format) =>
                formatsForPublicListing(format).every((key) => !counts[key]),
            ) && (
                <EmptyState
                    title="No publications yet"
                    description="Articles will be grouped here by format once they are published."
                />
            )}
        </div>
    );
}
